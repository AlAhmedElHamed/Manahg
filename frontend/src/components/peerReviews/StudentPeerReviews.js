import React, { useState, useEffect } from 'react';
import { 
  Card, Table, Badge, Button, Spinner, 
  Alert, Tabs, Tab, Dropdown
} from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import './StudentPeerReviews.css';

/**
 * StudentPeerReviews Component
 * 
 * Displays peer reviews assigned to a student and reviews received for their submissions
 */
const StudentPeerReviews = () => {
  const { courseId, assignmentId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // State for peer review data
  const [assignedReviews, setAssignedReviews] = useState([]);
  const [receivedReviews, setReceivedReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for assignment data
  const [assignment, setAssignment] = useState(null);
  const [course, setCourse] = useState(null);
  
  // Fetch peer review data
  useEffect(() => {
    const fetchPeerReviewData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch assigned reviews
        const assignedResponse = await axios.get('/api/my-assigned-reviews');
        
        // Filter by assignment if assignmentId is provided
        let filteredAssigned = assignedResponse.data;
        if (assignmentId) {
          filteredAssigned = filteredAssigned.filter(
            review => review.assignmentId._id === assignmentId
          );
        }
        
        // Filter by course if courseId is provided
        if (courseId) {
          filteredAssigned = filteredAssigned.filter(
            review => review.courseId._id === courseId
          );
        }
        
        setAssignedReviews(filteredAssigned);
        
        // Fetch received reviews
        const receivedResponse = await axios.get('/api/my-submission-reviews');
        
        // Filter by assignment if assignmentId is provided
        let filteredReceived = receivedResponse.data;
        if (assignmentId) {
          filteredReceived = filteredReceived.filter(
            review => review.assignmentId._id === assignmentId
          );
        }
        
        // Filter by course if courseId is provided
        if (courseId) {
          filteredReceived = filteredReceived.filter(
            review => review.courseId._id === courseId
          );
        }
        
        setReceivedReviews(filteredReceived);
        
        // Fetch assignment if assignmentId is provided
        if (assignmentId) {
          const assignmentResponse = await axios.get(`/api/assignments/${assignmentId}`);
          setAssignment(assignmentResponse.data);
        }
        
        // Fetch course if courseId is provided
        if (courseId) {
          const courseResponse = await axios.get(`/api/courses/${courseId}`);
          setCourse(courseResponse.data);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching peer review data:', err);
        setError(err.response?.data?.message || 'Failed to fetch peer review data');
        setLoading(false);
      }
    };
    
    fetchPeerReviewData();
  }, [assignmentId, courseId]);
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  };
  
  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge bg="warning">Pending</Badge>;
      case 'in_progress':
        return <Badge bg="info">In Progress</Badge>;
      case 'completed':
        return <Badge bg="success">Completed</Badge>;
      case 'disputed':
        return <Badge bg="danger">Disputed</Badge>;
      case 'resolved':
        return <Badge bg="primary">Resolved</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };
  
  // Calculate statistics
  const calculateStats = () => {
    const assignedCount = assignedReviews.length;
    const assignedCompleted = assignedReviews.filter(
      r => r.status === 'completed' || r.status === 'disputed' || r.status === 'resolved'
    ).length;
    
    const receivedCount = receivedReviews.length;
    const receivedCompleted = receivedReviews.filter(
      r => r.status === 'completed' || r.status === 'disputed' || r.status === 'resolved'
    ).length;
    
    return {
      assignedCount,
      assignedCompleted,
      assignedPending: assignedCount - assignedCompleted,
      receivedCount,
      receivedCompleted,
      receivedPending: receivedCount - receivedCompleted
    };
  };
  
  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading peer review data...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }
  
  const stats = calculateStats();
  
  return (
    <div className="student-peer-reviews">
      <h2>Peer Reviews</h2>
      {assignment && (
        <p className="text-muted">
          Peer reviews for {assignment.title}
        </p>
      )}
      {course && !assignment && (
        <p className="text-muted">
          Peer reviews for {course.title}
        </p>
      )}
      
      <div className="review-stats mb-4">
        <div className="row">
          <div className="col-md-6">
            <Card className="stats-card">
              <Card.Body>
                <h5>Reviews to Complete</h5>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value">{stats.assignedCount}</div>
                    <div className="stat-label">Total</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{stats.assignedCompleted}</div>
                    <div className="stat-label">Completed</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{stats.assignedPending}</div>
                    <div className="stat-label">Pending</div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
          
          <div className="col-md-6">
            <Card className="stats-card">
              <Card.Body>
                <h5>Reviews Received</h5>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value">{stats.receivedCount}</div>
                    <div className="stat-label">Total</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{stats.receivedCompleted}</div>
                    <div className="stat-label">Completed</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{stats.receivedPending}</div>
                    <div className="stat-label">Pending</div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>
      
      <Tabs defaultActiveKey="assigned" className="mb-4">
        <Tab eventKey="assigned" title="Reviews to Complete">
          {assignedReviews.length > 0 ? (
            <div className="table-responsive">
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Assignment</th>
                    <th>Course</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedReviews.map(review => (
                    <tr key={review._id}>
                      <td>{review.assignmentId.title}</td>
                      <td>{review.courseId.title}</td>
                      <td>{getStatusBadge(review.status)}</td>
                      <td>
                        {review.dueDate ? (
                          <span className={new Date(review.dueDate) < new Date() ? 'text-danger' : ''}>
                            {formatDate(review.dueDate)}
                          </span>
                        ) : (
                          'Not specified'
                        )}
                      </td>
                      <td>
                        {review.status === 'pending' || review.status === 'in_progress' ? (
                          <Button 
                            variant="primary" 
                            size="sm"
                            onClick={() => navigate(`/courses/${review.courseId._id}/assignments/${review.assignmentId._id}/peer-reviews/${review._id}`)}
                          >
                            Complete Review
                          </Button>
                        ) : (
                          <Button 
                            variant="outline-secondary" 
                            size="sm"
                            onClick={() => navigate(`/courses/${review.courseId._id}/assignments/${review.assignmentId._id}/peer-reviews/${review._id}`)}
                          >
                            View Review
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <Alert variant="info">
              You don't have any peer reviews to complete.
            </Alert>
          )}
        </Tab>
        
        <Tab eventKey="received" title="Reviews Received">
          {receivedReviews.length > 0 ? (
            <div className="table-responsive">
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Assignment</th>
                    <th>Course</th>
                    <th>Status</th>
                    <th>Rating</th>
                    <th>Completed</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {receivedReviews.map(review => (
                    <tr key={review._id}>
                      <td>{review.assignmentId.title}</td>
                      <td>{review.courseId.title}</td>
                      <td>{getStatusBadge(review.status)}</td>
                      <td>
                        {review.rating ? (
                          <div className="rating-display">
                            <span className="rating-stars">
                              {[...Array(5)].map((_, i) => (
                                <i 
                                  key={i} 
                                  className={`fas fa-star ${i < review.rating ? 'active' : ''}`}
                                ></i>
                              ))}
                            </span>
                            <span className="rating-value">{review.rating}/5</span>
                          </div>
                        ) : (
                          'Not rated'
                        )}
                      </td>
                      <td>{formatDate(review.completedAt)}</td>
                      <td>
                        <Dropdown>
                          <Dropdown.Toggle variant="outline-secondary" size="sm" id={`dropdown-${review._id}`}>
                            Actions
                          </Dropdown.Toggle>
                          
                          <Dropdown.Menu>
                            <Dropdown.Item 
                              onClick={() => navigate(`/courses/${review.courseId._id}/assignments/${review.assignmentId._id}/peer-reviews/${review._id}`)}
                            >
                              <i className="fas fa-eye me-2"></i>
                              View Review
                            </Dropdown.Item>
                            
                            {review.status === 'completed' && (
                              <Dropdown.Item 
                                onClick={() => navigate(`/courses/${review.courseId._id}/assignments/${review.assignmentId._id}/peer-reviews/${review._id}/feedback`)}
                              >
                                <i className="fas fa-comment me-2"></i>
                                Provide Feedback
                              </Dropdown.Item>
                            )}
                            
                            {review.status === 'completed' && (
                              <Dropdown.Item 
                                onClick={() => navigate(`/courses/${review.courseId._id}/assignments/${review.assignmentId._id}/peer-reviews/${review._id}/dispute`)}
                                className="text-danger"
                              >
                                <i className="fas fa-exclamation-triangle me-2"></i>
                                Dispute Review
                              </Dropdown.Item>
                            )}
                          </Dropdown.Menu>
                        </Dropdown>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <Alert variant="info">
              You haven't received any peer reviews yet.
            </Alert>
          )}
        </Tab>
      </Tabs>
      
      {!assignmentId && !courseId && (
        <div className="mt-4">
          <h5>All Courses with Peer Reviews</h5>
          <div className="course-list">
            {Array.from(new Set([
              ...assignedReviews.map(r => r.courseId._id),
              ...receivedReviews.map(r => r.courseId._id)
            ])).map(courseId => {
              const course = assignedReviews.find(r => r.courseId._id === courseId)?.courseId ||
                           receivedReviews.find(r => r.courseId._id === courseId)?.courseId;
              
              return (
                <Card key={courseId} className="course-card mb-3">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center">
                      <h6 className="mb-0">{course.title}</h6>
                      <Link 
                        to={`/courses/${courseId}/peer-reviews`}
                        className="btn btn-sm btn-outline-primary"
                      >
                        View Reviews
                      </Link>
                    </div>
                  </Card.Body>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentPeerReviews;
