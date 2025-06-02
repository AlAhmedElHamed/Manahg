import React, { useState } from 'react';
import { Table, Button, Badge, Spinner, Modal, Card } from 'react-bootstrap';
import { format } from 'date-fns';
import axios from 'axios';

const BookingList = ({ bookings, loading, onRefresh }) => {
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);

  const handleViewDetails = (booking) => {
    setCurrentBooking(booking);
    setShowDetailsModal(true);
  };

  const getStatusBadge = (status) => {
    let variant = 'secondary';
    
    switch (status) {
      case 'confirmed':
        variant = 'success';
        break;
      case 'cancelled':
        variant = 'danger';
        break;
      case 'completed':
        variant = 'primary';
        break;
      case 'no-show':
        variant = 'warning';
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

  const markAsCompleted = async (bookingId) => {
    try {
      await axios.put(`/api/office-hours/bookings/${bookingId}`, { status: 'completed' });
      if (onRefresh) onRefresh();
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error marking booking as completed:', error);
      alert('Failed to update booking status. Please try again.');
    }
  };

  const markAsNoShow = async (bookingId) => {
    try {
      await axios.put(`/api/office-hours/bookings/${bookingId}`, { status: 'no-show' });
      if (onRefresh) onRefresh();
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error marking booking as no-show:', error);
      alert('Failed to update booking status. Please try again.');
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

  if (!bookings || bookings.length === 0) {
    return (
      <div className="text-center my-4">
        <p>No bookings found. Students will appear here when they book your office hours.</p>
      </div>
    );
  }

  return (
    <>
      <Table responsive striped hover>
        <thead>
          <tr>
            <th>Student</th>
            <th>Date & Time</th>
            <th>Topic</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking._id}>
              <td>
                {booking.studentId?.firstName} {booking.studentId?.lastName}
                <br />
                <small className="text-muted">{booking.studentId?.email}</small>
              </td>
              <td>
                {formatDateTime(booking.sessionId?.startTime)}
                <br />
                <small className="text-muted">
                  {booking.sessionId?.scheduleId?.title || 'N/A'}
                </small>
              </td>
              <td>
                {booking.topic}
                {booking.description && (
                  <small className="d-block text-muted text-truncate" style={{ maxWidth: '200px' }}>
                    {booking.description}
                  </small>
                )}
              </td>
              <td>{getStatusBadge(booking.status)}</td>
              <td>
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={() => handleViewDetails(booking)}
                >
                  Details
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Booking Details Modal */}
      {showDetailsModal && currentBooking && (
        <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>Booking Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Card className="mb-3">
              <Card.Header>Student Information</Card.Header>
              <Card.Body>
                <p><strong>Name:</strong> {currentBooking.studentId?.firstName} {currentBooking.studentId?.lastName}</p>
                <p><strong>Email:</strong> {currentBooking.studentId?.email}</p>
              </Card.Body>
            </Card>
            
            <Card className="mb-3">
              <Card.Header>Session Information</Card.Header>
              <Card.Body>
                <p><strong>Schedule:</strong> {currentBooking.sessionId?.scheduleId?.title || 'N/A'}</p>
                <p><strong>Date & Time:</strong> {formatDateTime(currentBooking.sessionId?.startTime)} to {formatDateTime(currentBooking.sessionId?.endTime)}</p>
                <p><strong>Location:</strong> {
                  currentBooking.sessionId?.scheduleId?.location?.type === 'online' 
                    ? `Online (${currentBooking.sessionId?.scheduleId?.location?.platform || 'N/A'})` 
                    : currentBooking.sessionId?.scheduleId?.location?.address || 'N/A'
                }</p>
                {currentBooking.sessionId?.scheduleId?.location?.link && (
                  <p><strong>Meeting Link:</strong> <a href={currentBooking.sessionId?.scheduleId?.location?.link} target="_blank" rel="noopener noreferrer">{currentBooking.sessionId?.scheduleId?.location?.link}</a></p>
                )}
              </Card.Body>
            </Card>
            
            <Card className="mb-3">
              <Card.Header>Booking Details</Card.Header>
              <Card.Body>
                <p><strong>Topic:</strong> {currentBooking.topic}</p>
                {currentBooking.description && (
                  <div>
                    <p><strong>Description:</strong></p>
                    <p className="border p-2 bg-light">{currentBooking.description}</p>
                  </div>
                )}
                <p><strong>Status:</strong> {getStatusBadge(currentBooking.status)}</p>
                <p><strong>Booked On:</strong> {formatDateTime(currentBooking.createdAt)}</p>
                
                {currentBooking.isCancelled && (
                  <>
                    <p><strong>Cancelled On:</strong> {formatDateTime(currentBooking.cancelledAt)}</p>
                    {currentBooking.cancellationReason && (
                      <p><strong>Cancellation Reason:</strong> {currentBooking.cancellationReason}</p>
                    )}
                  </>
                )}
                
                {currentBooking.feedbackProvided && (
                  <>
                    <p><strong>Student Feedback:</strong></p>
                    <p><strong>Rating:</strong> {currentBooking.feedback?.rating}/5</p>
                    {currentBooking.feedback?.comments && (
                      <p><strong>Comments:</strong> {currentBooking.feedback.comments}</p>
                    )}
                  </>
                )}
              </Card.Body>
            </Card>
            
            {currentBooking.status === 'confirmed' && (
              <div className="d-flex justify-content-end">
                <Button 
                  variant="warning" 
                  className="me-2"
                  onClick={() => markAsNoShow(currentBooking._id)}
                >
                  Mark as No-Show
                </Button>
                <Button 
                  variant="success"
                  onClick={() => markAsCompleted(currentBooking._id)}
                >
                  Mark as Completed
                </Button>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
              Close
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </>
  );
};

export default BookingList;
