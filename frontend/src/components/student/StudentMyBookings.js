import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Spinner, Alert, Modal, Form, Tabs, Tab } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';

const StudentMyBookings = () => {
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
  
  const { user } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch student's bookings
        const response = await axios.get('/api/student/bookings');
        setBookings(response.data);
      } catch (err) {
        console.error('Error fetching bookings:', err);
        setError('Failed to load your bookings. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchBookings();
  }, []);
  
  // Filter bookings based on active tab
  const filteredBookings = bookings.filter(booking => {
    const now = new Date();
    const bookingTime = new Date(booking.startTime);
    
    if (activeTab === 'upcoming') {
      return bookingTime > now && booking.status !== 'cancelled';
    } else if (activeTab === 'past') {
      return bookingTime < now && booking.status !== 'cancelled';
    } else if (activeTab === 'cancelled') {
      return booking.status === 'cancelled';
    }
    return true;
  });
  
  // Sort bookings by date (upcoming: soonest first, past: most recent first)
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    const dateA = new Date(a.startTime);
    const dateB = new Date(b.startTime);
    return activeTab === 'upcoming' ? dateA - dateB : dateB - dateA;
  });
  
  const openDetailsModal = (booking) => {
    setCurrentBooking(booking);
    setShowDetailsModal(true);
  };
  
  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setCurrentBooking(null);
  };
  
  const openCancelModal = (booking) => {
    setCurrentBooking(booking);
    setCancellationReason('');
    setActionError(null);
    setActionSuccess(false);
    setShowCancelModal(true);
  };
  
  const closeCancelModal = () => {
    setShowCancelModal(false);
    
    // If cancellation was successful, refresh the booking list
    if (actionSuccess) {
      // Update the booking status in the local state
      setBookings(prev => prev.map(booking => 
        booking.id === currentBooking.id 
          ? { ...booking, status: 'cancelled' } 
          : booking
      ));
    }
    
    setCurrentBooking(null);
    setActionSuccess(false);
  };
  
  const openFeedbackModal = (booking) => {
    setCurrentBooking(booking);
    setFeedbackForm({
      rating: 5,
      comments: ''
    });
    setActionError(null);
    setActionSuccess(false);
    setShowFeedbackModal(true);
  };
  
  const closeFeedbackModal = () => {
    setShowFeedbackModal(false);
    
    // If feedback was successfully submitted, refresh the booking list
    if (actionSuccess) {
      // Update the booking in the local state
      setBookings(prev => prev.map(booking => 
        booking.id === currentBooking.id 
          ? { ...booking, hasFeedback: true } 
          : booking
      ));
    }
    
    setCurrentBooking(null);
    setActionSuccess(false);
  };
  
  const handleCancelBooking = async () => {
    if (!cancellationReason.trim()) {
      setActionError('Please provide a reason for cancellation.');
      return;
    }
    
    try {
      setActionLoading(true);
      setActionError(null);
      
      // Make API call to cancel the booking
      await axios.post(`/api/office-hours/cancel/${currentBooking.id}`, {
        reason: cancellationReason
      });
      
      setActionSuccess(true);
      
    } catch (err) {
      console.error('Error cancelling booking:', err);
      setActionError('Failed to cancel this booking. Please try again later.');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleFeedbackSubmit = async () => {
    if (!feedbackForm.comments.trim()) {
      setActionError('Please provide some comments about your session.');
      return;
    }
    
    try {
      setActionLoading(true);
      setActionError(null);
      
      // Make API call to submit feedback
      await axios.post(`/api/office-hours/feedback/${currentBooking.id}`, {
        rating: feedbackForm.rating,
        comments: feedbackForm.comments
      });
      
      setActionSuccess(true);
      
    } catch (err) {
      console.error('Error submitting feedback:', err);
      setActionError('Failed to submit feedback. Please try again later.');
    } finally {
      setActionLoading(false);
    }
  };
  
  const handleFeedbackChange = (e) => {
    const { name, value } = e.target;
    setFeedbackForm(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value
    }));
  };
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <Badge bg="success">Confirmed</Badge>;
      case 'pending':
        return <Badge bg="warning">Pending</Badge>;
      case 'cancelled':
        return <Badge bg="danger">Cancelled</Badge>;
      case 'completed':
        return <Badge bg="info">Completed</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };
  
  const formatSessionTime = (startTime, endTime) => {
    return `${format(new Date(startTime), 'MMM d, yyyy h:mm a')} - ${format(new Date(endTime), 'h:mm a')}`;
  };
  
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading your bookings...</p>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Button 
            variant="outline-danger" 
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>My Bookings</h1>
        <Button 
          variant="primary" 
          onClick={() => navigate('/student/office-hours')}
        >
          Book New Session
        </Button>
      </div>
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="upcoming" title="Upcoming">
          {sortedBookings.length === 0 ? (
            <Alert variant="info">
              <p className="mb-0">You don't have any upcoming bookings.</p>
            </Alert>
          ) : null}
        </Tab>
        <Tab eventKey="past" title="Past">
          {sortedBookings.length === 0 ? (
            <Alert variant="info">
              <p className="mb-0">You don't have any past bookings.</p>
            </Alert>
          ) : null}
        </Tab>
        <Tab eventKey="cancelled" title="Cancelled">
          {sortedBookings.length === 0 ? (
            <Alert variant="info">
              <p className="mb-0">You don't have any cancelled bookings.</p>
            </Alert>
          ) : null}
        </Tab>
      </Tabs>
      
      {sortedBookings.length > 0 && (
        <Row xs={1} md={2} className="g-4">
          {sortedBookings.map(booking => (
            <Col key={booking.id}>
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <Card.Title>{booking.instructorName}</Card.Title>
                    {getStatusBadge(booking.status)}
                  </div>
                  <Card.Subtitle className="mb-2 text-muted">
                    {booking.courseName}
                  </Card.Subtitle>
                  <Card.Text>
                    <strong>Time:</strong> {formatSessionTime(booking.startTime, booking.endTime)}
                    <br />
                    <strong>Duration:</strong> {booking.duration} minutes
                    <br />
                    <strong>Location:</strong> {booking.isVirtual ? 'Virtual (Zoom)' : booking.location}
                    {booking.status === 'cancelled' && (
                      <>
                        <br />
                        <strong>Cancelled by:</strong> {booking.cancelledBy === user.id ? 'You' : 'Instructor'}
                        <br />
                        <strong>Reason:</strong> {booking.cancellationReason}
                      </>
                    )}
                  </Card.Text>
                </Card.Body>
                <Card.Footer className="bg-white border-top-0">
                  <div className="d-flex justify-content-between">
                    <Button 
                      variant="outline-primary" 
                      onClick={() => openDetailsModal(booking)}
                    >
                      View Details
                    </Button>
                    
                    {booking.status === 'confirmed' && new Date(booking.startTime) > new Date() && (
                      <Button 
                        variant="outline-danger" 
                        onClick={() => openCancelModal(booking)}
                      >
                        Cancel
                      </Button>
                    )}
                    
                    {booking.status === 'completed' && !booking.hasFeedback && (
                      <Button 
                        variant="outline-success" 
                        onClick={() => openFeedbackModal(booking)}
                      >
                        Leave Feedback
                      </Button>
                    )}
                  </div>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      )}
      
      {/* Details Modal */}
      <Modal show={showDetailsModal} onHide={closeDetailsModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Booking Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentBooking && (
            <>
              <h5>{currentBooking.instructorName}</h5>
              <p className="text-muted mb-1">{currentBooking.courseName}</p>
              <p className="mb-3">{formatSessionTime(currentBooking.startTime, currentBooking.endTime)}</p>
              
              <hr />
              
              <dl className="row">
                <dt className="col-sm-4">Status</dt>
                <dd className="col-sm-8">{getStatusBadge(currentBooking.status)}</dd>
                
                <dt className="col-sm-4">Duration</dt>
                <dd className="col-sm-8">{currentBooking.duration} minutes</dd>
                
                <dt className="col-sm-4">Location</dt>
                <dd className="col-sm-8">{currentBooking.isVirtual ? 'Virtual (Zoom)' : currentBooking.location}</dd>
                
                {currentBooking.isVirtual && (
                  <>
                    <dt className="col-sm-4">Zoom Link</dt>
                    <dd className="col-sm-8">
                      <a href={currentBooking.zoomLink} target="_blank" rel="noopener noreferrer">
                        Join Meeting
                      </a>
                    </dd>
                  </>
                )}
                
                <dt className="col-sm-4">Booking Reason</dt>
                <dd className="col-sm-8">{currentBooking.reason || 'Not provided'}</dd>
                
                {currentBooking.instructorNotes && (
                  <>
                    <dt className="col-sm-4">Instructor Notes</dt>
                    <dd className="col-sm-8">{currentBooking.instructorNotes}</dd>
                  </>
                )}
                
                {currentBooking.status === 'cancelled' && (
                  <>
                    <dt className="col-sm-4">Cancelled By</dt>
                    <dd className="col-sm-8">{currentBooking.cancelledBy === user.id ? 'You' : 'Instructor'}</dd>
                    
                    <dt className="col-sm-4">Cancellation Reason</dt>
                    <dd className="col-sm-8">{currentBooking.cancellationReason}</dd>
                    
                    <dt className="col-sm-4">Cancelled On</dt>
                    <dd className="col-sm-8">{format(new Date(currentBooking.cancelledAt), 'MMM d, yyyy h:mm a')}</dd>
                  </>
                )}
                
                {currentBooking.hasFeedback && (
                  <>
                    <dt className="col-sm-4">Your Rating</dt>
                    <dd className="col-sm-8">
                      {/* Rating stars would go here */}
                      {currentBooking.feedback?.rating}/5
                    </dd>
                    
                    <dt className="col-sm-4">Your Feedback</dt>
                    <dd className="col-sm-8">{currentBooking.feedback?.comments}</dd>
                  </>
                )}
              </dl>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeDetailsModal}>
            Close
          </Button>
          {currentBooking && currentBooking.status === 'confirmed' && new Date(currentBooking.startTime) > new Date() && (
            <Button 
              variant="danger" 
              onClick={() => {
                closeDetailsModal();
                openCancelModal(currentBooking);
              }}
            >
              Cancel Booking
            </Button>
          )}
        </Modal.Footer>
      </Modal>
      
      {/* Cancel Modal */}
      <Modal show={showCancelModal} onHide={closeCancelModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Cancel Booking</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {actionSuccess ? (
            <Alert variant="success">
              <Alert.Heading>Booking Cancelled</Alert.Heading>
              <p>
                Your booking has been successfully cancelled.
                The instructor will be notified of this cancellation.
              </p>
            </Alert>
          ) : (
            <>
              <p>
                Are you sure you want to cancel this booking with {currentBooking?.instructorName} on{' '}
                {currentBooking && format(new Date(currentBooking.startTime), 'MMM d, yyyy h:mm a')}?
              </p>
              
              <Alert variant="warning">
                Please note that cancellations made less than 24 hours before the session
                may still count against your booking limit.
              </Alert>
              
              <Form.Group className="mb-3">
                <Form.Label>Reason for Cancellation</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Please provide a reason for cancelling this booking..."
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  isInvalid={!!actionError}
                />
                <Form.Control.Feedback type="invalid">
                  {actionError}
                </Form.Control.Feedback>
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          {actionSuccess ? (
            <Button variant="primary" onClick={closeCancelModal}>
              Close
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={closeCancelModal} disabled={actionLoading}>
                Back
              </Button>
              <Button 
                variant="danger" 
                onClick={handleCancelBooking}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Cancelling...
                  </>
                ) : 'Confirm Cancellation'}
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
      
      {/* Feedback Modal */}
      <Modal show={showFeedbackModal} onHide={closeFeedbackModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Leave Feedback</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {actionSuccess ? (
            <Alert variant="success">
              <Alert.Heading>Feedback Submitted</Alert.Heading>
              <p>
                Thank you for providing feedback on your session.
                Your input helps instructors improve their office hours.
              </p>
            </Alert>
          ) : (
            <>
              <p>
                Please rate your session with {currentBooking?.instructorName} on{' '}
                {currentBooking && format(new Date(currentBooking.startTime), 'MMM d, yyyy')}:
              </p>
              
              <Form>
                <Form.Group className="mb-4">
                  <Form.Label>Rating</Form.Label>
                  <div className="d-flex justify-content-between">
                    {[1, 2, 3, 4, 5].map(rating => (
                      <Form.Check
                        key={rating}
                        type="radio"
                        id={`rating-${rating}`}
                        name="rating"
                        value={rating}
                        checked={feedbackForm.rating === rating}
                        onChange={handleFeedbackChange}
                        label={rating}
                        className="mx-2"
                      />
                    ))}
                  </div>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Comments</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="comments"
                    placeholder="Please share your thoughts about this session..."
                    value={feedbackForm.comments}
                    onChange={handleFeedbackChange}
                    isInvalid={!!actionError}
                  />
                  <Form.Control.Feedback type="invalid">
                    {actionError}
                  </Form.Control.Feedback>
                </Form.Group>
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          {actionSuccess ? (
            <Button variant="primary" onClick={closeFeedbackModal}>
              Close
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={closeFeedbackModal} disabled={actionLoading}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handleFeedbackSubmit}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Submitting...
                  </>
                ) : 'Submit Feedback'}
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default StudentMyBookings;
