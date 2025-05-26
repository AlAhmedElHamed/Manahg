import React, {useState, useCallback} from 'react';
import { Card, Table, Button, Modal, Form, Row, Col, Badge } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEdit, faTrash, faSave, faTimes, faCheck, faInfoCircle } from '@fortawesome/free-solid-svg-icons';

const SubscriptionPlans = () => {
  const [plans, setPlans] = useState([
    {
      id: 1,
      name: 'Free',
      description: 'Basic features for individuals',
      monthlyPrice: 0,
      annualPrice: 0,
      features: ['1 Course', 'Basic Analytics', 'Email Support'],
      isActive: true
    },
    {
      id: 2,
      name: 'Basic',
      description: 'Essential features for beginners',
      monthlyPrice: 29,
      annualPrice: 290,
      features: ['10 Courses', 'Standard Analytics', 'Priority Email Support', 'Custom Domain'],
      isActive: true
    },
    {
      id: 3,
      name: 'Professional',
      description: 'Advanced features for professionals',
      monthlyPrice: 79,
      annualPrice: 790,
      features: ['Unlimited Courses', 'Advanced Analytics', '24/7 Support', 'Custom Domain', 'White Labeling'],
      isActive: true
    },
    {
      id: 4,
      name: 'Enterprise',
      description: 'Complete solution for organizations',
      monthlyPrice: 199,
      annualPrice: 1990,
      features: ['Unlimited Everything', 'Dedicated Support', 'Custom Integrations', 'SSO', 'API Access'],
      isActive: true
    }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleClose = () => {
    setShowModal(false);
    setCurrentPlan(null);
    setIsEditing(false);
  };

  const handleShow = (plan = null, editing = false) => {
    setCurrentPlan(plan || {
      name: '',
      description: '',
      monthlyPrice: 0,
      annualPrice: 0,
      features: [],
      isActive: true
    });
    setIsEditing(editing);
    setShowModal(true);
  };

  const handleSave = () => {
    if (isEditing) {
      setPlans(plans.map(plan => plan.id === currentPlan.id ? currentPlan : plan));
    } else {
      setPlans([...plans, { ...currentPlan, id: plans.length + 1 }]);
    }
    handleClose();
  };

  const handleDelete = (id) => {
    setPlans(plans.filter(plan => plan.id !== id));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentPlan({ ...currentPlan, [name]: value });
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setCurrentPlan({ ...currentPlan, [name]: parseFloat(value) || 0 });
  };

  const handleFeaturesChange = (e) => {
    const features = e.target.value.split('\\n').map(feature => feature.trim()).filter(Boolean);
    setCurrentPlan({ ...currentPlan, features });
  };

  const handleToggleActive = (id) => {
    setPlans(plans.map(plan => 
      plan.id === id ? { ...plan, isActive: !plan.isActive } : plan
    ));
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>Subscription Plans</h4>
        <Button variant="primary" onClick={() => handleShow()}>
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          Add New Plan
        </Button>
      </div>

      <Card className="shadow mb-4">
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Monthly Price</th>
                <th>Annual Price</th>
                <th>Features</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.map(plan => (
                <tr key={plan.id}>
                  <td>{plan.name}</td>
                  <td>{plan.description}</td>
                  <td>${plan.monthlyPrice}</td>
                  <td>${plan.annualPrice}</td>
                  <td>
                    <ul className="list-unstyled mb-0">
                      {plan.features.slice(0, 2).map((feature, index) => (
                        <li key={index}><FontAwesomeIcon icon={faCheck} className="text-success me-2" />{feature}</li>
                      ))}
                      {plan.features.length > 2 && (
                        <li className="text-muted">+{plan.features.length - 2} more</li>
                      )}
                    </ul>
                  </td>
                  <td>
                    <Badge bg={plan.isActive ? 'success' : 'secondary'}>
                      {plan.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td>
                    <Button variant="outline-primary" size="sm" className="me-2" onClick={() => handleShow(plan, true)}>
                      <FontAwesomeIcon icon={faEdit} />
                    </Button>
                    <Button variant="outline-danger" size="sm" className="me-2" onClick={() => handleDelete(plan.id)}>
                      <FontAwesomeIcon icon={faTrash} />
                    </Button>
                    <Button 
                      variant={plan.isActive ? 'outline-secondary' : 'outline-success'} 
                      size="sm"
                      onClick={() => handleToggleActive(plan.id)}
                    >
                      <FontAwesomeIcon icon={plan.isActive ? faTimes : faCheck} />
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
          <Modal.Title>{isEditing ? 'Edit Subscription Plan' : 'Add New Subscription Plan'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Plan Name</Form.Label>
                  <Form.Control 
                    type="text" 
                    name="name" 
                    value={currentPlan?.name || ''} 
                    onChange={handleInputChange}
                    placeholder="e.g. Basic, Professional, Enterprise"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select 
                    name="isActive" 
                    value={currentPlan?.isActive ? 'true' : 'false'} 
                    onChange={(e) => setCurrentPlan({ ...currentPlan, isActive: e.target.value === 'true' })}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                type="text" 
                name="description" 
                value={currentPlan?.description || ''} 
                onChange={handleInputChange}
                placeholder="Brief description of the plan"
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Monthly Price ($)</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="monthlyPrice" 
                    value={currentPlan?.monthlyPrice || 0} 
                    onChange={handlePriceChange}
                    min="0"
                    step="0.01"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Annual Price ($)</Form.Label>
                  <Form.Control 
                    type="number" 
                    name="annualPrice" 
                    value={currentPlan?.annualPrice || 0} 
                    onChange={handlePriceChange}
                    min="0"
                    step="0.01"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Features (one per line)</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={5} 
                value={currentPlan?.features?.join('\\n') || ''} 
                onChange={handleFeaturesChange}
                placeholder="Enter features, one per line"
              />
              <Form.Text className="text-muted">
                <FontAwesomeIcon icon={faInfoCircle} className="me-1" />
                Enter each feature on a new line. These will be displayed as bullet points.
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            <FontAwesomeIcon icon={faTimes} className="me-2" />
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            <FontAwesomeIcon icon={faSave} className="me-2" />
            {isEditing ? 'Update Plan' : 'Save Plan'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default SubscriptionPlans;
