import React, { useState } from 'react';
import { Table, Button, Badge, Spinner, Modal, Form } from 'react-bootstrap';
import { format } from 'date-fns';

const SessionList = ({ sessions, loading, onCancel }) => {
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [cancellationReason, setCancellationReason] = useState('');

  const handleCancelClick = (session) => {
    setCurrentSession(session);
    setCancellationReason('');
    setShowCancelModal(true);
  };

  const handleCancelConfirm = () => {
    onCancel(currentSession._id, cancellationReason);
    setShowCancelModal(false);
  };

  const getStatusBadge = (status) => {
    let variant = 'secondary';
    
    switch (status) {
      case 'scheduled':
        variant = 'info';
        break;
      case 'booked':
        variant = 'primary';
        break;
      case 'completed':
        variant = 'success';
        break;
      case 'cancelled':
        variant = 'danger';
        break;
      default:
        variant = 'secondary';
    }
    
    return (
      <Badge bg={variant}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatDateTime = (dateString) => {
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

  if (!sessions || sessions.length === 0) {
    return (
      <div className="text-center my-4">
        <p>No office hours sessions found. Create a schedule to generate sessions.</p>
      </div>
    );
  }

  return (
    <>
      <Table responsive striped hover>
        <thead>
          <tr>
            <th>Schedule</th>
            <th>Date & Time</th>
            <th>Duration</th>
            <th>Bookings</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr key={session._id}>
              <td>{session.scheduleId?.title || 'N/A'}</td>
              <td>
                {formatDateTime(session.startTime)}
                <br />
                <small className="text-muted">
                  to {formatDateTime(session.endTime).split(' ').slice(3).join(' ')}
                </small>
              </td>
              <td>
                {session.scheduleId?.sessionDuration || 
                  Math.round((new Date(session.endTime) - new Date(session.startTime)) / (1000 * 60))} min
              </td>
              <td>
                {session.bookingCount !== undefined ? 
                  `${session.bookingCount} / ${session.scheduleId?.maxParticipants || 1}` : 
                  'N/A'}
              </td>
              <td>{getStatusBadge(session.status)}</td>
              <td>
                {session.status !== 'cancelled' && session.status !== 'completed' && (
                  <Button 
                    variant="outline-danger" 
                    size="sm"
                    onClick={() => handleCancelClick(session)}
                  >
                    Cancel
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Cancel Confirmation Modal */}
      <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Cancel Session</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to cancel this session on {currentSession && formatDateTime(currentSession.startTime)}?</p>
          <p className="text-danger">This will notify all students who have booked this session.</p>
          
          <Form.Group className="mb-3">
            <Form.Label>Cancellation Reason (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder="Provide a reason for cancellation"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
            Back
          </Button>
          <Button variant="danger" onClick={handleCancelConfirm}>
            Cancel Session
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default SessionList;
