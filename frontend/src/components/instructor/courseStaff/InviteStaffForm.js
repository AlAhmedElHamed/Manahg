import React, { useState } from 'react';
import { Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';

const InviteStaffForm = ({ courseId, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    email: '',
    role: 'teaching-assistant',
    customTitle: '',
    sections: [],
    notes: '',
    permissions: {
      manageContent: false,
      manageStudents: false,
      manageDiscussions: true,
      gradeAssignments: true,
      manageQuizzes: false,
      viewAnalytics: false,
      provideFeedback: true,
      manageOfficeHours: false
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRoleChange = (e) => {
    const role = e.target.value;
    
    // Set default permissions based on role
    let permissions = { ...formData.permissions };
    
    if (role === 'co-instructor') {
      permissions = {
        manageContent: true,
        manageStudents: true,
        manageDiscussions: true,
        gradeAssignments: true,
        manageQuizzes: true,
        viewAnalytics: true,
        provideFeedback: true,
        manageOfficeHours: true
      };
    } else if (role === 'teaching-assistant') {
      permissions = {
        manageContent: false,
        manageStudents: false,
        manageDiscussions: true,
        gradeAssignments: true,
        manageQuizzes: false,
        viewAnalytics: false,
        provideFeedback: true,
        manageOfficeHours: false
      };
    }
    
    setFormData(prev => ({
      ...prev,
      role,
      permissions
    }));
  };

  const handlePermissionChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [name]: checked
      }
    }));
  };

  const handleSectionChange = (e) => {
    const sections = e.target.value.split(',').map(section => section.trim()).filter(Boolean);
    setFormData(prev => ({
      ...prev,
      sections
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      // Validate form
      if (!formData.email) {
        throw new Error('Email is required');
      }
      
      if (!formData.role) {
        throw new Error('Role is required');
      }
      
      // Submit form
      await onSubmit(formData);
    } catch (err) {
      console.error('Error submitting form:', err);
      setError(err.message || 'Failed to invite staff. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-4">
      <Card.Header as="h5">Invite Course Staff</Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form onSubmit={handleSubmit}>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Email Address*</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter email address"
                  required
                />
                <Form.Text className="text-muted">
                  An invitation will be sent to this email address.
                </Form.Text>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Role*</Form.Label>
                <Form.Select
                  name="role"
                  value={formData.role}
                  onChange={handleRoleChange}
                  required
                >
                  <option value="teaching-assistant">Teaching Assistant</option>
                  <option value="co-instructor">Co-Instructor</option>
                </Form.Select>
                <Form.Text className="text-muted">
                  Co-instructors have more permissions by default.
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Custom Title (Optional)</Form.Label>
                <Form.Control
                  type="text"
                  name="customTitle"
                  value={formData.customTitle}
                  onChange={handleInputChange}
                  placeholder={formData.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant'}
                />
                <Form.Text className="text-muted">
                  A custom title to display instead of the default role name.
                </Form.Text>
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Sections (Optional)</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.sections.join(', ')}
                  onChange={handleSectionChange}
                  placeholder="e.g., Section A, Morning Group, Advanced Track"
                />
                <Form.Text className="text-muted">
                  Comma-separated list of sections this staff member will be responsible for.
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-3">
            <Form.Label>Notes (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Private notes about this staff member"
            />
          </Form.Group>
          
          <h5 className="mt-4">Permissions</h5>
          
          <div className="border p-3 rounded mb-3">
            <Form.Check
              type="checkbox"
              id="manageContent"
              name="manageContent"
              label="Manage Course Content"
              checked={formData.permissions.manageContent}
              onChange={handlePermissionChange}
              className="mb-2"
            />
            <Form.Text className="text-muted d-block mb-3">
              Can create, edit, and delete modules, lessons, and course materials.
            </Form.Text>
            
            <Form.Check
              type="checkbox"
              id="manageStudents"
              name="manageStudents"
              label="Manage Students"
              checked={formData.permissions.manageStudents}
              onChange={handlePermissionChange}
              className="mb-2"
            />
            <Form.Text className="text-muted d-block mb-3">
              Can view student information, manage enrollments, and communicate with students.
            </Form.Text>
            
            <Form.Check
              type="checkbox"
              id="manageDiscussions"
              name="manageDiscussions"
              label="Manage Discussions"
              checked={formData.permissions.manageDiscussions}
              onChange={handlePermissionChange}
              className="mb-2"
            />
            <Form.Text className="text-muted d-block mb-3">
              Can create, edit, and moderate course discussions and announcements.
            </Form.Text>
            
            <Form.Check
              type="checkbox"
              id="gradeAssignments"
              name="gradeAssignments"
              label="Grade Assignments"
              checked={formData.permissions.gradeAssignments}
              onChange={handlePermissionChange}
              className="mb-2"
            />
            <Form.Text className="text-muted d-block mb-3">
              Can review and grade student assignments and provide feedback.
            </Form.Text>
            
            <Form.Check
              type="checkbox"
              id="manageQuizzes"
              name="manageQuizzes"
              label="Manage Quizzes"
              checked={formData.permissions.manageQuizzes}
              onChange={handlePermissionChange}
              className="mb-2"
            />
            <Form.Text className="text-muted d-block mb-3">
              Can create, edit, and manage quizzes and assessments.
            </Form.Text>
            
            <Form.Check
              type="checkbox"
              id="viewAnalytics"
              name="viewAnalytics"
              label="View Analytics"
              checked={formData.permissions.viewAnalytics}
              onChange={handlePermissionChange}
              className="mb-2"
            />
            <Form.Text className="text-muted d-block mb-3">
              Can access course analytics, reports, and student performance data.
            </Form.Text>
            
            <Form.Check
              type="checkbox"
              id="provideFeedback"
              name="provideFeedback"
              label="Provide Feedback"
              checked={formData.permissions.provideFeedback}
              onChange={handlePermissionChange}
              className="mb-2"
            />
            <Form.Text className="text-muted d-block mb-3">
              Can provide feedback on student work and participate in discussions.
            </Form.Text>
            
            <Form.Check
              type="checkbox"
              id="manageOfficeHours"
              name="manageOfficeHours"
              label="Manage Office Hours"
              checked={formData.permissions.manageOfficeHours}
              onChange={handlePermissionChange}
              className="mb-2"
            />
            <Form.Text className="text-muted d-block mb-3">
              Can schedule and manage office hours and student appointments.
            </Form.Text>
          </div>
          
          <div className="d-flex justify-content-end">
            <Button variant="secondary" onClick={onCancel} className="me-2">
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Sending Invitation...' : 'Send Invitation'}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default InviteStaffForm;
