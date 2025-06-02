import React, { useState } from 'react';
import { Table, Button, Badge, Spinner, Modal } from 'react-bootstrap';
import { format } from 'date-fns';

const PendingInvitations = ({ invitations, loading, onResend, onRemove }) => {
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [currentInvitation, setCurrentInvitation] = useState(null);

  const handleResendClick = (invitation) => {
    onResend(invitation._id);
  };

  const handleRemoveClick = (invitation) => {
    setCurrentInvitation(invitation);
    setShowRemoveModal(true);
  };

  const handleRemoveConfirm = () => {
    onRemove(currentInvitation._id);
    setShowRemoveModal(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return format(date, 'MMM d, yyyy h:mm a');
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

  if (!invitations || invitations.length === 0) {
    return (
      <div className="text-center my-4">
        <p>No pending invitations.</p>
      </div>
    );
  }

  return (
    <>
      <Table responsive striped hover>
        <thead>
          <tr>
            <th>Email</th>
            <th>Role</th>
            <th>Title</th>
            <th>Invited On</th>
            <th>Invited By</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {invitations.map((invitation) => (
            <tr key={invitation._id}>
              <td>{invitation.userId?.email}</td>
              <td>
                <Badge bg={invitation.role === 'co-instructor' ? 'primary' : 'info'}>
                  {invitation.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant'}
                </Badge>
              </td>
              <td>{invitation.customTitle || (invitation.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant')}</td>
              <td>{formatDate(invitation.invitedAt)}</td>
              <td>
                {invitation.invitedBy ? (
                  `${invitation.invitedBy.firstName} ${invitation.invitedBy.lastName}`
                ) : (
                  'N/A'
                )}
              </td>
              <td>
                <Button 
                  variant="outline-primary" 
                  size="sm" 
                  className="me-2"
                  onClick={() => handleResendClick(invitation)}
                >
                  Resend
                </Button>
                <Button 
                  variant="outline-danger" 
                  size="sm"
                  onClick={() => handleRemoveClick(invitation)}
                >
                  Cancel
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Remove Confirmation Modal */}
      <Modal show={showRemoveModal} onHide={() => setShowRemoveModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Cancel Invitation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to cancel the invitation to <strong>{currentInvitation?.userId?.email}</strong>?</p>
          <p>They will no longer be able to accept this invitation.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRemoveModal(false)}>
            Back
          </Button>
          <Button variant="danger" onClick={handleRemoveConfirm}>
            Cancel Invitation
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PendingInvitations;
