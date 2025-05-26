import React, {useState, useEffect, useCallback} from 'react';
import { Card, ListGroup, Badge, Alert, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faTimes, faInfoCircle, faLock, faUnlock } from '@fortawesome/free-solid-svg-icons';

const UserRolePermissions = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [subscription, setSubscription] = useState(null);
  const [permissions, setPermissions] = useState([]);
  
const fetchData = useCallback(async () => { {
      try {
        setLoading(true);
        
        // Fetch current user's subscription
        const subscriptionResponse = await axios.get('/api/subscriptions/current');
        setSubscription(subscriptionResponse.data);
        
        // Fetch user permissions
        const userResponse = await axios.get('/api/auth/me');
        setPermissions(userResponse.data.permissions || []);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user role data:', err);
        setError('Failed to load user role information');
        setLoading(false);
      }
    }, []);\n\nconst { currentUser } = useAuth();

  useEffect(() => {
    

    if (currentUser) {
      fetchData();
    }
  }, [currentUser, fetchData]);

  const groupPermissionsByCategory = () => {
    const grouped = {};
    
    permissions.forEach(permission => {
      const [category, action] = permission.split(':');
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(action);
    });
    
    return grouped;
  };

  const renderPermissionGroups = () => {
    const grouped = groupPermissionsByCategory();
    
    return Object.entries(grouped).map(([category, actions]) => (
      <div key={category} className="mb-3">
        <h6 className="text-capitalize">{category} Permissions</h6>
        <div className="d-flex flex-wrap">
          {actions.map(action => (
            <Badge 
              key={action} 
              bg="info" 
              className="me-2 mb-2 p-2"
            >
              <FontAwesomeIcon icon={faUnlock} className="me-1" />
              {action}
            </Badge>
          ))}
        </div>
      </div>
    ));
  };

  if (loading) {
    return (
      <div className="text-center my-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Alert variant="warning">
        <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
        Please log in to view your role and permissions.
      </Alert>
    );
  }

  return (
    <Card className="mb-4">
      <Card.Header as="h5">
        Your Role & Permissions
      </Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <div className="mb-4">
          <h6>Current Role</h6>
          <Badge 
            bg="primary" 
            className="p-2 fs-6"
          >
            {currentUser.role}
          </Badge>
          
          {subscription && subscription.tier && (
            <div className="mt-3">
              <small className="text-muted">
                Based on your <strong>{subscription.tier.name}</strong> subscription
              </small>
            </div>
          )}
        </div>
        
        <div className="permissions-section">
          <h6>Your Permissions</h6>
          {permissions.length > 0 ? (
            renderPermissionGroups()
          ) : (
            <Alert variant="info">
              <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
              No specific permissions assigned.
            </Alert>
          )}
        </div>
        
        {subscription && subscription.tier && (
          <div className="mt-4">
            <h6>Available Roles in Your Subscription</h6>
            <ListGroup>
              {subscription.tier.allowedRoles.map(role => (
                <ListGroup.Item key={role} className="d-flex justify-content-between align-items-center">
                  <span className="text-capitalize">{role}</span>
                  {currentUser.role === role ? (
                    <Badge bg="success">Current</Badge>
                  ) : (
                    <Badge bg="secondary">Available</Badge>
                  )}
                </ListGroup.Item>
              ))}
            </ListGroup>
          </div>
        )}
      </Card.Body>
      <Card.Footer className="text-muted">
        <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
        Need more permissions? Consider upgrading your subscription plan.
      </Card.Footer>
    </Card>
  );
};

export default UserRolePermissions;
