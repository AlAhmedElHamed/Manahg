import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert, Modal } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
 


const OfficeHoursBooking = () => {
  const [sessions, setSessions] = useState([]);
  const [filteredSessions, setFilteredSessions] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    courseId: '',
    instructorId: '',
    startDate: '',
    endDate: ''
  });
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    topic: '',
    description: ''
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [userBookings, setUserBookings] = useState([]);
  
  const { courseId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    fetchData();
  }, [currentUser, navigate, courseId]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Set initial course filter if provided in URL
      if (courseId) {
        setFilters(prev => ({ ...prev, courseId }));
      }

      // Fetch available sessions
      const queryParams = new URLSearchParams();
      if (courseId) {
        queryParams.append('courseId', courseId);
      }
      
      const [sessionsRes, instructorsRes, coursesRes, bookingsRes] = await Promise.all([
        axios.get(`/api/office-hours/sessions/available?${queryParams}`),
        axios.get('/api/users/instructors'),
        axios.get('/api/courses/enrolled'),
        axios.get('/api/office-hours/bookings/student')
      ]);

      setSessions(sessionsRes.data.sessions);
      setFilteredSessions(sessionsRes.data.sessions);
      setInstructors(instructorsRes.data.instructors);
      setCourses(coursesRes.data.courses);
      setUserBookings(bookingsRes.data.bookings);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load available office hours. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };
  
  const filterSessions = () => {
    // Start with a copy of the sessions array
    let filteredSessions = [...sessions];
    
    if (filters.courseId) {
      filteredSessions = filteredSessions.filter(session => 
        session.scheduleId?.courseId?._id === filters.courseId
      );
    }
    
    if (filters.instructorId) {
      filteredSessions = filteredSessions.filter(session => 
        session.instructorId?._id === filters.instructorId
      );
    }
    
    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      filteredSessions = filteredSessions.filter(session => 
        new Date(session.startTime) >= startDate
      );
    }
    
    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59);
      filteredSessions = filteredSessions.filter(session => 
        new Date(session.startTime) <= endDate
      );
    }
    
    setFilteredSessions(filteredSessions);
  };

  const resetFilters = () => {
    setFilters({
      courseId: courseId || '',
      instructorId: '',
      startDate: '',
      endDate: ''
    });
    setFilteredSessions(sessions);
  };

  const applyFilters = () => {
    let filtered = [...sessions];
    
    if (filters.courseId) {
      filtered = filtered.filter(session => session.courseId === filters.courseId);
    }
    
    if (filters.instructorId) {
      filtered = filtered.filter(session => session.instructorId === filters.instructorId);
    }
    
    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      filtered = filtered.filter(session => new Date(session.startTime) >= startDate);
    }
    
    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59);
      filtered = filtered.filter(session => new Date(session.startTime) <= endDate);
    }
    
    setFilteredSessions(filtered);
  };

  const handleBookClick = (session) => {
    setCurrentSession(session);
    setBookingForm({
      topic: '',
      description: ''
    });
    setBookingError(null);
    setBookingSuccess(false);
    setShowBookingModal(true);
  };

  const handleBookingFormChange = (e) => {
    const { name, value } = e.target;
    setBookingForm(prev => ({ ...prev, [name]: value }));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setBookingError(null);
    setBookingSuccess(false);
    
    try {
      // Validate form
      if (!bookingForm.topic) {
        throw new Error('Please provide a topic for the session');
      }
      
      // Submit booking
      await axios.post('/api/office-hours/bookings', {
        sessionId: currentSession._id,
        topic: bookingForm.topic,
        description: bookingForm.description
      });
      
      setBookingSuccess(true);
      
      // Refresh data after successful booking
      setTimeout(() => {
        setShowBookingModal(false);
        fetchData();
      }, 2000);
    } catch (err) {
      console.error('Error booking session:', err);
      setBookingError(err.response?.data?.message || err.message || 'Failed to book session. Please try again.');
    } finally {
      setBookingLoading(false);
    }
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

  const isSessionBooked = (sessionId) => {
    return userBookings.some(booking => 
      booking.sessionId?._id === sessionId && 
      (booking.status === 'confirmed' || booking.status === 'completed')
    );
  };

  return (
    <Container className="my-4">
      <h1>Book Office Hours</h1>
      <p className="text-muted">
        Schedule one-on-one or group sessions with your instructors.
      </p>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Filter Sessions</h5>
        </Card.Header>
        <Card.Body>
          <Form>
            <Row>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Course</Form.Label>
                  <Form.Select
                    name="courseId"
                    value={filters.courseId}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Courses</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id}>
                        {course.title}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Instructor</Form.Label>
                  <Form.Select
                    name="instructorId"
                    value={filters.instructorId}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Instructors</option>
                    {instructors.map(instructor => (
                      <option key={instructor._id} value={instructor._id}>
                        {instructor.firstName} {instructor.lastName}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>From Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="startDate"
                    value={filters.startDate}
                    onChange={handleFilterChange}
                  />
                </Form.Group>
              </Col>
              
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>To Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="endDate"
                    value={filters.endDate}
                    onChange={handleFilterChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <div className="d-flex justify-content-end">
              <Button variant="secondary" onClick={resetFilters} className="me-2">
                Reset
              </Button>
              <Button variant="primary" onClick={applyFilters}>
                Apply Filters
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>

      <h2 className="mb-3">Available Sessions</h2>
      
      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      ) : filteredSessions.length === 0 ? (
        <Alert variant="info">
          No available office hours sessions found. Please check back later or adjust your filters.
        </Alert>
      ) : (
        <Row>
          {filteredSessions.map(session => {
            const isBooked = isSessionBooked(session._id);
            
            return (
              <Col md={6} lg={4} key={session._id} className="mb-4">
                <Card className="h-100">
                  <Card.Header>
                    <h5 className="mb-0">{session.scheduleId?.title || 'Office Hours'}</h5>
                  </Card.Header>
                  <Card.Body>
                    <p className="mb-2">
                      <strong>Instructor:</strong> {session.instructorId?.firstName} {session.instructorId?.lastName}
                    </p>
                    <p className="mb-2">
                      <strong>Course:</strong> {session.scheduleId?.courseId?.title || 'General'}
                    </p>
                    <p className="mb-2">
                      <strong>Date & Time:</strong> {formatDateTime(session.startTime)}
                    </p>
                    <p className="mb-2">
                      <strong>Duration:</strong> {session.scheduleId?.sessionDuration || 30} minutes
                    </p>
                    <p className="mb-2">
                      <strong>Location:</strong> {
                        session.scheduleId?.location?.type === 'online' 
                          ? `Online (${session.scheduleId?.location?.platform || 'N/A'})` 
                          : session.scheduleId?.location?.address || 'N/A'
                      }
                    </p>
                    {session.scheduleId?.description && (
                      <p className="mb-2">
                        <strong>Description:</strong> {session.scheduleId.description}
                      </p>
                    )}
                    <p className="mb-2">
                      <strong>Available Slots:</strong> {session.availableSlots} of {session.scheduleId?.maxParticipants || 1}
                    </p>
                  </Card.Body>
                  <Card.Footer className="d-flex justify-content-end">
                    {isBooked ? (
                      <Button variant="success" disabled>
                        Already Booked
                      </Button>
                    ) : (
                      <Button 
                        variant="primary" 
                        onClick={() => handleBookClick(session)}
                        disabled={session.availableSlots <= 0}
                      >
                        {session.availableSlots <= 0 ? 'Fully Booked' : 'Book Session'}
                      </Button>
                    )}
                  </Card.Footer>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      {/* Booking Modal */}
      <Modal show={showBookingModal} onHide={() => setShowBookingModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Book Office Hours Session</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {bookingSuccess ? (
            <Alert variant="success">
              Session booked successfully! You will receive a confirmation email shortly.
            </Alert>
          ) : (
            <>
              {bookingError && <Alert variant="danger">{bookingError}</Alert>}
              
              <p>You are booking a session with <strong>{currentSession?.instructorId?.firstName} {currentSession?.instructorId?.lastName}</strong></p>
              <p><strong>Date & Time:</strong> {currentSession && formatDateTime(currentSession.startTime)}</p>
              <p><strong>Duration:</strong> {currentSession?.scheduleId?.sessionDuration || 30} minutes</p>
              
              <Form onSubmit={handleBookingSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Topic*</Form.Label>
                  <Form.Control
                    type="text"
                    name="topic"
                    value={bookingForm.topic}
                    onChange={handleBookingFormChange}
                    placeholder="e.g., Assignment Help, Course Questions, Career Advice"
                    required
                  />
                  <Form.Text className="text-muted">
                    Please provide a brief topic for this session.
                  </Form.Text>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Description (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={bookingForm.description}
                    onChange={handleBookingFormChange}
                    placeholder="Provide more details about what you'd like to discuss"
                  />
                </Form.Group>
                
                <div className="d-flex justify-content-end">
                  <Button 
                    variant="secondary" 
                    onClick={() => setShowBookingModal(false)} 
                    className="me-2"
                    disabled={bookingLoading}
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={bookingLoading || !bookingForm.topic}
                  >
                    {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                  </Button>
                </div>
              </Form>
            </>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default OfficeHoursBooking;
