import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './InstructorTools.css';

const MyStaffAssignments = () => {
  const [staffCourses, setStaffCourses] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    fetchData();
  }, [currentUser, navigate]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch active staff courses
      const activeCourses = await axios.get('/api/staff/courses', {
        params: { status: 'active' }
      });
      setStaffCourses(activeCourses.data);

      // Fetch pending invitations
      const pendingCourses = await axios.get('/api/staff/courses', {
        params: { status: 'pending' }
      });
      setPendingInvitations(pendingCourses.data);
    } catch (err) {
      console.error('Error fetching staff courses:', err);
      setError('Failed to load your course assignments. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptInvitation = async (courseId, staffId) => {
    try {
      await axios.post(`/api/staff/${staffId}/accept`);
      fetchData();
    } catch (err) {
      console.error('Error accepting invitation:', err);
      setError('Failed to accept invitation. Please try again.');
    }
  };

  const handleDeclineInvitation = async (courseId, staffId) => {
    try {
      await axios.post(`/api/staff/${staffId}/decline`);
      fetchData();
    } catch (err) {
      console.error('Error declining invitation:', err);
      setError('Failed to decline invitation. Please try again.');
    }
  };

  if (loading) {
    return (
      <Container className="instructor-tool-container">
        <h1 className="tool-header">My Teaching Assignments</h1>
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      </Container>
    );
  }

  return (
    <Container className="instructor-tool-container">
      <h1 className="tool-header">My Teaching Assignments</h1>
      <p className="tool-description">
        Courses where you are a co-instructor or teaching assistant
      </p>

      {error && <Alert variant="danger">{error}</Alert>}

      {pendingInvitations.length > 0 && (
        <div className="mb-4">
          <h2 className="h4 mb-3">Pending Invitations</h2>
          <Row>
            {pendingInvitations.map((invitation) => (
              <Col md={6} lg={4} key={invitation.courseId} className="mb-4">
                <Card className="h-100 border-warning">
                  <Card.Header className="bg-warning bg-opacity-25">
                    <h5 className="mb-0">Invitation: {invitation.title}</h5>
                  </Card.Header>
                  <Card.Body>
                    <p className="mb-2">
                      <strong>Role:</strong>{' '}
                      <Badge bg={invitation.role === 'co-instructor' ? 'primary' : 'info'}>
                        {invitation.customTitle || (invitation.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant')}
                      </Badge>
                    </p>
                    <p className="mb-2">
                      <strong>Instructor:</strong> {invitation.instructor?.firstName} {invitation.instructor?.lastName}
                    </p>
                    {invitation.sections && invitation.sections.length > 0 && (
                      <p className="mb-2">
                        <strong>Sections:</strong> {invitation.sections.join(', ')}
                      </p>
                    )}
                    <div className="d-grid gap-2 mt-3">
                      <Button 
                        variant="success" 
                        onClick={() => handleAcceptInvitation(invitation.courseId, invitation._id)}
                      >
                        Accept Invitation
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        onClick={() => handleDeclineInvitation(invitation.courseId, invitation._id)}
                      >
                        Decline
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      <h2 className="h4 mb-3">Active Assignments</h2>
      {staffCourses.length === 0 ? (
        <Alert variant="info">
          You don't have any active teaching assignments yet.
        </Alert>
      ) : (
        <Row>
          {staffCourses.map((course) => (
            <Col md={6} lg={4} key={course.courseId} className="mb-4">
              <Card className="h-100">
                <Card.Header>
                  <h5 className="mb-0">{course.title}</h5>
                </Card.Header>
                {course.thumbnail && (
                  <img 
                    src={course.thumbnail} 
                    alt={course.title} 
                    className="card-img-top course-thumbnail"
                    style={{ height: '140px', objectFit: 'cover' }}
                  />
                )}
                <Card.Body>
                  <p className="mb-2">
                    <strong>Role:</strong>{' '}
                    <Badge bg={course.role === 'co-instructor' ? 'primary' : 'info'}>
                      {course.customTitle || (course.role === 'co-instructor' ? 'Co-Instructor' : 'Teaching Assistant')}
                    </Badge>
                  </p>
                  <p className="mb-2">
                    <strong>Instructor:</strong> {course.instructor?.firstName} {course.instructor?.lastName}
                  </p>
                  <p className="mb-2">
                    <strong>Students:</strong> {course.enrollmentCount || 0}
                  </p>
                  {course.sections && course.sections.length > 0 && (
                    <p className="mb-2">
                      <strong>Sections:</strong> {course.sections.join(', ')}
                    </p>
                  )}
                  <h6 className="mt-3 mb-2">Your Permissions:</h6>
                  <ul className="small permissions-list">
                    {course.permissions.manageContent && <li>Manage course content</li>}
                    {course.permissions.manageStudents && <li>Manage students</li>}
                    {course.permissions.manageDiscussions && <li>Manage discussions</li>}
                    {course.permissions.gradeAssignments && <li>Grade assignments</li>}
                    {course.permissions.manageQuizzes && <li>Manage quizzes</li>}
                    {course.permissions.viewAnalytics && <li>View analytics</li>}
                    {course.permissions.provideFeedback && <li>Provide feedback</li>}
                    {course.permissions.manageOfficeHours && <li>Manage office hours</li>}
                  </ul>
                </Card.Body>
                <Card.Footer>
                  <Link 
                    to={`/instructor/courses/${course.courseId}/view`} 
                    className="btn btn-primary w-100"
                  >
                    Go to Course
                  </Link>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default MyStaffAssignments;
