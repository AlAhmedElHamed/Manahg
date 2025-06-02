import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Spinner, Alert, Modal, Form, Tabs, Tab } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [feedbackForm, setFeedbackForm] = useState({
    rating: 5,
    comments: ''
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(false);
  
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    fetchBookings();
  }, [currentUser, navigate]);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/office-hours/bookings/student');
      setBookings(response.data.bookings);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('Failed to load your bookings. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (booking) => {
    setCurrentBooking(booking);
    setShowDetailsModal(true);
  };

  const handleCancelClick = (booking) => {
    setCurrentBooking(booking);
    setCancellationReason('');
    setActionError(null);
    setActionSuccess(false);
    setShowCancelModal(true);
  };

  const handleFeedbackClick = (booking) => {
    setCurrentBooking(booking);
    setFeedbackForm({
      rating: 5,
      comments: ''
    });
    setActionError(null);
    setActionSuccess(false);
    setShowFeedbackModal(true);
  };

  const handleCancelSubmit = async () => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(false);
    
    try {
      await axios.post(`/api/office-hours/bookings/${currentBooking._id}/cancel`, {
        cancellationReason
      });
      
      setActionSuccess(true);
      
      // Refresh bookings after successful cancellation
      setTimeout(() => {
        setShowCancelModal(false);
        fetchBookings();
      }, 1500);
    } catch (err) {
      console.error('Error cancelling booking:', err);
      setActionError(err.response?.data?.message || err.message || 'Failed to cancel booking. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFeedbackSubmit = async () => {
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(false);
    
    try {
      await axios.post(`/api/office-hours/bookings/${currentBooking._id}/feedback`, feedbackForm);
      
      setActionSuccess(true);
      
      // Refresh bookings after successful feedback submission
      setTimeout(() => {
        setShowFeedbackModal(false);
        fetchBookings();
      }, 1500);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      setActionError(err.response?.data?.message || err.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFeedbackChange = (e) => {
    const { name, value } = e.target;
    setFeedbackForm(prev => ({ ...prev, [name]: value }));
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

  const filterBookings = (bookings, tab) => {
    const now = new Date();
    
    switch (tab) {
      case 'upcoming':
        return bookings.filter(booking => 
          (booking.status === 'confirmed') && 
          new Date(booking.sessionId?.startTime) > now
        );
      case 'past':
        return bookings.filter(booking => 
          (booking.status === 'completed' || booking.status === 'no-show') || 
          (new Date(booking.sessionId?.startTime) < now && booking.status !== 'cancelled')
        );
      case 'cancelled':
        return bookings.filter(booking => booking.status === 'cancelled');
      default:
        return bookings;
    }
  };

  if (loading) {
    return (
      <Container className="my-4">
        <h1>My Bookings</h1>
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      </Container>
    );
  }

  return (
    <Container className="my-4">
      <h1>My Bookings</h1>
      <p className="text-muted">
        Manage your office hours sessions and appointments.
      </p>

      {error && <Alert variant="danger">{error}</Alert>}

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="upcoming" title="Upcoming">
          {renderBookingsList(filterBookings(bookings, 'upcoming'), 'upcoming')}
        </Tab>
        <Tab eventKey="past" title="Past">
          {renderBookingsList(filterBookings(bookings, 'past'), 'past')}
        </Tab>
        <Tab eventKey="cancelled" title="Cancelled">
          {renderBookingsList(filterBookings(bookings, 'cancelled'), 'cancelled')}
        </Tab>
      </Tabs>

      {/* Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Booking Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentBooking && (
            <>
              <Card className="mb-3">
                <Card.Header>Session Information</Card.Header>
                <Card.Body>
                  <p><strong>Schedule:</strong> {currentBooking.sessionId?.scheduleId?.title || 'N/A'}</p>
                  <p><strong>Instructor:</strong> {currentBooking.sessionId?.instructorId?.firstName} {currentBooking.sessionId?.instructorId?.lastName}</p>
                  <p><strong>Date & Time:</strong> {formatDateTime(currentBooking.sessionId?.startTime)} to {formatDateTime(currentBooking.sessionId?.endTime)}</p>
                  <p><strong>Duration:</strong> {currentBooking.sessionId?.scheduleId?.sessionDuration || 30} minutes</p>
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
                      <p><strong>Your Feedback:</strong></p>
                      <p><strong>Rating:</strong> {currentBooking.feedback?.rating}/5</p>
                      {currentBooking.feedback?.comments && (
                        <p><strong>Comments:</strong> {currentBooking.feedback.comments}</p>
                      )}
                    </>
                  )}
                </Card.Body>
              </Card>
              
              <div className="d-flex justify-content-end">
                {currentBooking.status === 'confirmed' && new Date(currentBooking.sessionId?.startTime) > new Date() && (
                  <Button 
                    variant="danger" 
                    onClick={() => {
                      setShowDetailsModal(false);
                      handleCancelClick(currentBooking);
                    }}
                  >
                    Cancel Booking
                  </Button>
                )}
                
                {currentBooking.status === 'completed' && !currentBooking.feedbackProvided && (
                  <Button 
                    variant="primary" 
                    onClick={() => {
                      setShowDetailsModal(false);
                      handleFeedbackClick(currentBooking);
                    }}
                  >
                    Provide Feedback
                  </Button>
                )}
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Cancel Modal */}
      <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Cancel Booking</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {actionSuccess ? (
            <Alert variant="success">
              Booking cancelled successfully!
            </Alert>
          ) : (
            <>
              {actionError && <Alert variant="danger">{actionError}</Alert>}
              
              <p>Are you sure you want to cancel your booking with <strong>{currentBooking?.sessionId?.instructorId?.firstName} {currentBooking?.sessionId?.instructorId?.lastName}</strong> on {currentBooking && formatDateTime(currentBooking.sessionId?.startTime)}?</p>
              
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
            </>
          )}
        </Modal.Body>
        {!actionSuccess && (
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
              Back
            </Button>
            <Button 
              variant="danger" 
              onClick={handleCancelSubmit}
              disabled={actionLoading}
            >
              {actionLoading ? 'Cancelling...' : 'Confirm Cancellation'}
            </Button>
          </Modal.Footer>
        )}
      </Modal>

      {/* Feedback Modal */}
      <Modal show={showFeedbackModal} onHide={() => setShowFeedbackModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Provide Feedback</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {actionSuccess ? (
            <Alert variant="success">
              Thank you for your feedback!
            </Alert>
          ) : (
            <>
              {actionError && <Alert variant="danger">{actionError}</Alert>}
              
              <p>Please rate your session with <strong>{currentBooking?.sessionId?.instructorId?.firstName} {currentBooking?.sessionId?.instructorId?.lastName}</strong> on {currentBooking && formatDateTime(currentBooking.sessionId?.startTime)}.</p>
              
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Rating (1-5)</Form.Label>
                  <div className="d-flex">
                    {[1, 2, 3, 4, 5].map(rating => (
                      <div key={rating} className="me-3">
                        <Form.Check
                          type="radio"
                          id={`rating-${rating}`}
                          name="rating"
                          value={rating}
                          checked={parseInt(feedbackForm.rating) === rating}
                          onChange={handleFeedbackChange}
                          label={rating}
                        />
                      </div>
                    ))}
                  </div>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Comments (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="comments"
                    value={feedbackForm.comments}
                    onChange={handleFeedbackChange}
                    placeholder="Share your thoughts about the session"
                  />
                </Form.Group>
              </Form>
            </>
          )}
        </Modal.Body>
        {!actionSuccess && (
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowFeedbackModal(false)}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              onClick={handleFeedbackSubmit}
              disabled={actionLoading}
            >
              {actionLoading ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </Modal.Footer>
        )}
      </Modal>
    </Container>
  );

  function renderBookingsList(filteredBookings, tabKey) {
    if (filteredBookings.length === 0) {
      return (
        <Alert variant="info">
          {tabKey === 'upcoming' 
            ? "You don't have any upcoming bookings. Book a session to get started!" 
            : tabKey === 'past'
              ? "You don't have any past sessions."
              : "You don't have any cancelled bookings."}
        </Alert>
      );
    }

    return (
      <Row>
        {filteredBookings.map(booking => (
          <Col md={6} lg={4} key={booking._id} className="mb-4">
            <Card className="h-100">
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">{booking.topic}</h5>
                {getStatusBadge(booking.status)}
              </Card.Header>
              <Card.Body>
                <p className="mb-2">
                  <strong>Instructor:</strong> {booking.sessionId?.instructorId?.firstName} {booking.sessionId?.instructorId?.lastName}
                </p>
                <p className="mb-2">
                  <strong>Date & Time:</strong> {formatDateTime(booking.sessionId?.startTime)}
                </p>
                <p className="mb-2">
                  <strong>Duration:</strong> {booking.sessionId?.scheduleId?.sessionDuration || 30} minutes
                </p>
                <p className="mb-2">
                  <strong>Location:</strong> {
                    booking.sessionId?.scheduleId?.location?.type === 'online' 
                      ? 'Online' 
                      : 'In-Person'
                  }
                </p>
                {booking.description && (
                  <p className="mb-2 text-truncate">
                    <strong>Description:</strong> {booking.description}
                  </p>
                )}
                {booking.feedbackProvided && (
                  <p className="mb-2">
                    <strong>Your Rating:</strong> {booking.feedback?.rating}/5
                  </p>
                )}
              </Card.Body>
              <Card.Footer className="d-flex justify-content-between">
                <Button 
                  variant="outline-primary" 
                  onClick={() => handleViewDetails(booking)}
                >
                  View Details
                </Button>
                
                {tabKey === 'upcoming' && (
                  <Button 
                    variant="outline-danger" 
                    onClick={() => handleCancelClick(booking)}
                  >
                    Cancel
                  </Button>
                )}
                
                {tabKey === 'past' && booking.status === 'completed' && !booking.feedbackProvided && (
                  <Button 
                    variant="outline-success" 
                    onClick={() => handleFeedbackClick(booking)}
                  >
                    Rate
                  </Button>
                )}
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>
    );
  }
};

export default MyBookings;
