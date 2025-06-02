import React, { useState } from 'react';
import { Table, Button, Badge, Spinner, Modal, Form } from 'react-bootstrap';
import { format } from 'date-fns';

const StaffList = ({ staff, loading, onUpdate, onRemove }) => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [currentStaff, setCurrentStaff] = useState(null);
  const [formData, setFormData] = useState({
    permissions: {},
    customTitle: '',
    sections: [],
    notes: ''
  });

  const handleEditClick = (staffMember) => {
    setCurrentStaff(staffMember);
    setFormData({
      permissions: { ...staffMember.permissions },
      customTitle: staffMember.customTitle || '',
      sections: staffMember.sections || [],
      notes: staffMember.notes || ''
    });
    setShowEditModal(true);
  };

  const handleRemoveClick = (staffMember) => {
    setCurrentStaff(staffMember);
    setShowRemoveModal(true);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSectionChange = (e) => {
    const sections = e.target.value.split(',').map(section => section.trim()).filter(Boolean);
    setFormData(prev => ({
      ...prev,
      sections
    }));
  };

  const handleUpdateSubmit = () => {
    onUpdate(currentStaff._id, formData);
    setShowEditModal(false);
  };

  const handleRemoveConfirm = () => {
    onRemove(currentStaff._id);
    setShowRemoveModal(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return format(date, 'MMM d, yyyy');
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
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

  if (!staff || staff.length === 0) {
    return (
      <div className="text-center my-4">
        <p>No staff members found. Invite co-instructors or teaching assistants to get started.</p>
      </div>
    );
  }

  return (
    <>
      <Table responsive striped hover>
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Title</th>
            <th>Sections</th>
            <th>Joined</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {staff.map((staffMember) => (
            <tr key={staffMember._id}>
              <td>
                {staffMember.userId?.firstName} {staffMember.userId?.lastName}
                <br />
                <small className="text-muted">{staffMember.userId?.email}</small>
              </td>
              <td>
                <Badge bg={staffMember.role === 'co-instructor' ? 'primary' : 'info'}>
                  {staffMember.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant'}
                </Badge>
              </td>
              <td>{staffMember.customTitle || (staffMember.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant')}</td>
              <td>
                {staffMember.sections && staffMember.sections.length > 0 ? (
                  staffMember.sections.join(', ')
                ) : (
                  <span className="text-muted">All sections</span>
                )}
              </td>
              <td>{formatDate(staffMember.acceptedAt)}</td>
              <td>
                <Button 
                  variant="outline-primary" 
                  size="sm" 
                  className="me-2"
                  onClick={() => handleEditClick(staffMember)}
                >
                  Edit
                </Button>
                <Button 
                  variant="outline-danger" 
                  size="sm"
                  onClick={() => handleRemoveClick(staffMember)}
                >
                  Remove
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Edit Modal */}
      {showEditModal && currentStaff && (
        <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>
              Edit {currentStaff.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant'} Permissions
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <p>
              Editing permissions for <strong>{currentStaff.userId?.firstName} {currentStaff.userId?.lastName}</strong>
            </p>
            
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Custom Title (Optional)</Form.Label>
                <Form.Control
                  type="text"
                  name="customTitle"
                  value={formData.customTitle}
                  onChange={handleInputChange}
                  placeholder={currentStaff.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant'}
                />
                <Form.Text className="text-muted">
                  A custom title to display instead of the default role name.
                </Form.Text>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Sections (Optional)</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.sections.join(', ')}
                  onChange={handleSectionChange}
                  placeholder="e.g., Section A, Morning Group, Advanced Track"
                />
                <Form.Text className="text-muted">
                  Comma-separated list of sections this staff member is responsible for.
                </Form.Text>
              </Form.Group>
              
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
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleUpdateSubmit}>
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Remove Confirmation Modal */}
      <Modal show={showRemoveModal} onHide={() => setShowRemoveModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Removal</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to remove <strong>{currentStaff?.userId?.firstName} {currentStaff?.userId?.lastName}</strong> as a {currentStaff?.role === 'co-instructor' ? 'co-instructor' : 'teaching assistant'}?</p>
          <p className="text-danger">This action cannot be undone. They will lose access to manage this course.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRemoveModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleRemoveConfirm}>
            Remove
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default StaffList;
