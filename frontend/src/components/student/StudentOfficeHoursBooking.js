import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert, Modal } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
 
const StudentOfficeHoursBooking = () => {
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
  const [selectedSession, setSelectedSession] = useState(null);
  const [bookingReason, setBookingReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const { courseId } = useParams();
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch available office hours sessions
        const sessionsResponse = await axios.get('/api/office-hours/available');
        setSessions(sessionsResponse.data);
        setFilteredSessions(sessionsResponse.data);
        
        // Fetch instructors
        const instructorsResponse = await axios.get('/api/instructors');
        setInstructors(instructorsResponse.data);
        
        // Fetch courses the student is enrolled in
        const coursesResponse = await axios.get('/api/student/courses');
        setCourses(coursesResponse.data);
        
        // If courseId is provided in URL, set it as filter
        if (courseId) {
          setFilters(prev => ({
            ...prev,
            courseId
          }));
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load available office hours. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [courseId]);
  
  useEffect(() => {
    // Apply filters whenever filters state changes
    applyFilters();
  }, [filters, sessions]);
  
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
  
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const resetFilters = () => {
    setFilters({
      courseId: '',
      instructorId: '',
      startDate: '',
      endDate: ''
    });
  };
  
  const openBookingModal = (session) => {
    setSelectedSession(session);
    setShowBookingModal(true);
    setBookingReason('');
    setBookingError(null);
    setBookingSuccess(false);
  };
  
  const closeBookingModal = () => {
    setShowBookingModal(false);
    setSelectedSession(null);
    
    // If booking was successful, redirect to my bookings page
    if (bookingSuccess) {
      navigate('/student/bookings');
    }
  };
  
  const handleBookSession = async () => {
    if (!bookingReason.trim()) {
      setBookingError('Please provide a reason for booking this session.');
      return;
    }
    
    try {
      setBookingLoading(true);
      setBookingError(null);
      
      // Make API call to book the session
      await axios.post('/api/office-hours/book', {
        sessionId: selectedSession.id,
        studentId: user.id,
        reason: bookingReason
      });
      
      setBookingSuccess(true);
      
      // Remove the booked session from the list
      setSessions(prev => prev.filter(session => session.id !== selectedSession.id));
      
    } catch (err) {
      console.error('Error booking session:', err);
      setBookingError('Failed to book this session. Please try again later.');
    } finally {
      setBookingLoading(false);
    }
  };
  
  const getInstructorName = (instructorId) => {
    const instructor = instructors.find(i => i.id === instructorId);
    return instructor ? instructor.name : 'Unknown Instructor';
  };
  
  const getCourseName = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.title : 'Unknown Course';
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
        <p className="mt-3">Loading available office hours...</p>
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
      <h1 className="mb-4">Book Office Hours</h1>
      <p className="text-muted mb-4">
        Schedule one-on-one time with your instructors to get help with course material,
        ask questions, or receive personalized feedback on your progress.
      </p>
      
      {/* Filters */}
      <Card className="mb-4 shadow-sm">
        <Card.Body>
          <h5 className="mb-3">Filter Sessions</h5>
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
                    <option key={course.id} value={course.id}>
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
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.name}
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
            <Button 
              variant="outline-secondary" 
              onClick={resetFilters}
              className="me-2"
            >
              Reset Filters
            </Button>
          </div>
        </Card.Body>
      </Card>
      
      {/* Results */}
      {filteredSessions.length === 0 ? (
        <Alert variant="info">
          <Alert.Heading>No Sessions Available</Alert.Heading>
          <p>
            There are no office hours sessions available matching your criteria.
            Try adjusting your filters or check back later.
          </p>
        </Alert>
      ) : (
        <>
          <p className="mb-3">Showing {filteredSessions.length} available sessions</p>
          <Row xs={1} md={2} lg={3} className="g-4">
            {filteredSessions.map(session => (
              <Col key={session.id}>
                <Card className="h-100 shadow-sm">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Card.Title>{getInstructorName(session.instructorId)}</Card.Title>
                      <span className="badge bg-primary">{session.duration} min</span>
                    </div>
                    <Card.Subtitle className="mb-2 text-muted">
                      {getCourseName(session.courseId)}
                    </Card.Subtitle>
                    <Card.Text>
                      <strong>Time:</strong> {formatSessionTime(session.startTime, session.endTime)}
                      <br />
                      <strong>Topic:</strong> {session.topic || 'General Office Hours'}
                      <br />
                      {session.description && (
                        <>
                          <strong>Description:</strong> {session.description}
                          <br />
                        </>
                      )}
                      <strong>Location:</strong> {session.isVirtual ? 'Virtual (Zoom)' : session.location}
                    </Card.Text>
                  </Card.Body>
                  <Card.Footer className="bg-white border-top-0">
                    <Button 
                      variant="primary" 
                      className="w-100"
                      onClick={() => openBookingModal(session)}
                    >
                      Book Session
                    </Button>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}
      
      {/* Booking Modal */}
      <Modal show={showBookingModal} onHide={closeBookingModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Book Office Hours Session</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {bookingSuccess ? (
            <Alert variant="success">
              <Alert.Heading>Booking Successful!</Alert.Heading>
              <p>
                Your office hours session has been booked successfully.
                You can view and manage your bookings in the My Bookings section.
              </p>
            </Alert>
          ) : (
            <>
              {selectedSession && (
                <div className="mb-4">
                  <h5>{getInstructorName(selectedSession.instructorId)}</h5>
                  <p className="text-muted mb-1">{getCourseName(selectedSession.courseId)}</p>
                  <p className="mb-3">{formatSessionTime(selectedSession.startTime, selectedSession.endTime)}</p>
                  <hr />
                </div>
              )}
              
              <Form.Group className="mb-3">
                <Form.Label>Reason for Booking</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Briefly describe what you'd like to discuss during this session..."
                  value={bookingReason}
                  onChange={(e) => setBookingReason(e.target.value)}
                  isInvalid={!!bookingError}
                />
                <Form.Control.Feedback type="invalid">
                  {bookingError}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  This helps the instructor prepare for your session.
                </Form.Text>
              </Form.Group>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          {bookingSuccess ? (
            <Button variant="primary" onClick={closeBookingModal}>
              Go to My Bookings
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={closeBookingModal} disabled={bookingLoading}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handleBookSession}
                disabled={bookingLoading}
              >
                {bookingLoading ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Booking...
                  </>
                ) : 'Confirm Booking'}
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default StudentOfficeHoursBooking;
