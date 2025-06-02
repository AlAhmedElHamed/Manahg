import React, { useState, useEffect } from 'react';
import { 
  Card, Form, Button, Alert, Spinner, 
  OverlayTrigger, Tooltip, Table
} from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './PeerReviewAssignment.css';

/**
 * PeerReviewAssignment Component
 * 
 * Allows instructors to assign peer reviews for assignments
 */
const PeerReviewAssignment = () => {
  const { courseId, assignmentId } = useParams();
  const { currentUser } = useAuth();
  
  // State for assignment data
  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for peer review assignment
  const [reviewsPerSubmission, setReviewsPerSubmission] = useState(2);
  const [reviewsPerStudent, setReviewsPerStudent] = useState(2);
  const [dueDate, setDueDate] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [assignmentMethod, setAssignmentMethod] = useState('reviewsPerSubmission');
  
  // State for assignment process
  const [assigning, setAssigning] = useState(false);
  const [assignmentSuccess, setAssignmentSuccess] = useState(false);
  const [assignmentResult, setAssignmentResult] = useState(null);
  
  // State for existing peer reviews
  const [existingReviews, setExistingReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  
  // Fetch assignment data
  useEffect(() => {
    const fetchAssignmentData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch assignment
        const assignmentResponse = await axios.get(`/api/assignments/${assignmentId}`);
        setAssignment(assignmentResponse.data);
        
        // Fetch submissions
        const submissionsResponse = await axios.get(`/api/assignments/${assignmentId}/submissions`);
        setSubmissions(submissionsResponse.data);
        
        // Fetch existing peer reviews
        fetchExistingReviews();
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching assignment data:', err);
        setError(err.response?.data?.message || 'Failed to fetch assignment data');
        setLoading(false);
      }
    };
    
    fetchAssignmentData();
  }, [assignmentId]);
  
  // Fetch existing peer reviews
  const fetchExistingReviews = async () => {
    try {
      setLoadingReviews(true);
      
      const response = await axios.get(`/api/assignments/${assignmentId}/peer-reviews`);
      setExistingReviews(response.data);
      
      setLoadingReviews(false);
    } catch (err) {
      console.error('Error fetching existing peer reviews:', err);
      setLoadingReviews(false);
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setAssigning(true);
      setError('');
      setAssignmentSuccess(false);
      
      // Prepare request data
      const requestData = {
        isAnonymous,
        dueDate: dueDate || undefined
      };
      
      // Add assignment method
      if (assignmentMethod === 'reviewsPerSubmission') {
        requestData.reviewsPerSubmission = reviewsPerSubmission;
      } else {
        requestData.reviewsPerStudent = reviewsPerStudent;
      }
      
      // Assign peer reviews
      const response = await axios.post(
        `/api/assignments/${assignmentId}/peer-reviews`,
        requestData
      );
      
      setAssignmentResult(response.data);
      setAssignmentSuccess(true);
      
      // Fetch updated peer reviews
      fetchExistingReviews();
      
      setAssigning(false);
    } catch (err) {
      console.error('Error assigning peer reviews:', err);
      setError(err.response?.data?.message || 'Failed to assign peer reviews');
      setAssigning(false);
    }
  };
  
  // Calculate statistics
  const calculateStats = () => {
    const submittedCount = submissions.filter(s => s.status === 'submitted').length;
    const pendingReviews = existingReviews.filter(r => r.status === 'pending').length;
    const completedReviews = existingReviews.filter(r => r.status === 'completed' || r.status === 'resolved').length;
    const disputedReviews = existingReviews.filter(r => r.status === 'disputed').length;
    
    return {
      submittedCount,
      pendingReviews,
      completedReviews,
      disputedReviews,
      totalReviews: existingReviews.length
    };
  };
  
  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading assignment data...</p>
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
    <div className="peer-review-assignment">
      <h2>Peer Review Assignment</h2>
      <p className="text-muted">
        Assign peer reviews for {assignment?.title}
      </p>
      
      <div className="row">
        <div className="col-md-8">
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Assignment Settings</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <div className="assignment-stats mb-4">
                  <h6>Assignment Statistics</h6>
                  <div className="stats-grid">
                    <div className="stat-item">
                      <div className="stat-value">{submissions.length}</div>
                      <div className="stat-label">Total Submissions</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">{stats.submittedCount}</div>
                      <div className="stat-label">Submitted</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">{stats.totalReviews}</div>
                      <div className="stat-label">Total Reviews</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">{stats.pendingReviews}</div>
                      <div className="stat-label">Pending</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">{stats.completedReviews}</div>
                      <div className="stat-label">Completed</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">{stats.disputedReviews}</div>
                      <div className="stat-label">Disputed</div>
                    </div>
                  </div>
                </div>
                
                <Form.Group className="mb-3">
                  <Form.Label>Assignment Method</Form.Label>
                  <div className="mb-3">
                    <Form.Check
                      type="radio"
                      id="reviewsPerSubmission"
                      name="assignmentMethod"
                      label="Reviews per submission"
                      checked={assignmentMethod === 'reviewsPerSubmission'}
                      onChange={() => setAssignmentMethod('reviewsPerSubmission')}
                      className="mb-2"
                    />
                    <Form.Check
                      type="radio"
                      id="reviewsPerStudent"
                      name="assignmentMethod"
                      label="Reviews per student"
                      checked={assignmentMethod === 'reviewsPerStudent'}
                      onChange={() => setAssignmentMethod('reviewsPerStudent')}
                    />
                  </div>
                </Form.Group>
                
                {assignmentMethod === 'reviewsPerSubmission' ? (
                  <Form.Group className="mb-3">
                    <Form.Label>
                      Reviews per Submission
                      <OverlayTrigger
                        placement="top"
                        overlay={
                          <Tooltip>
                            Number of reviewers assigned to each submission
                          </Tooltip>
                        }
                      >
                        <i className="fas fa-info-circle ms-2"></i>
                      </OverlayTrigger>
                    </Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      max={Math.max(1, submissions.length - 1)}
                      value={reviewsPerSubmission}
                      onChange={(e) => setReviewsPerSubmission(parseInt(e.target.value))}
                      required
                    />
                    <Form.Text className="text-muted">
                      Maximum: {Math.max(1, submissions.length - 1)} (based on number of submissions)
                    </Form.Text>
                  </Form.Group>
                ) : (
                  <Form.Group className="mb-3">
                    <Form.Label>
                      Reviews per Student
                      <OverlayTrigger
                        placement="top"
                        overlay={
                          <Tooltip>
                            Number of submissions each student will review
                          </Tooltip>
                        }
                      >
                        <i className="fas fa-info-circle ms-2"></i>
                      </OverlayTrigger>
                    </Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      max={Math.max(1, submissions.length - 1)}
                      value={reviewsPerStudent}
                      onChange={(e) => setReviewsPerStudent(parseInt(e.target.value))}
                      required
                    />
                    <Form.Text className="text-muted">
                      Maximum: {Math.max(1, submissions.length - 1)} (based on number of submissions)
                    </Form.Text>
                  </Form.Group>
                )}
                
                <Form.Group className="mb-3">
                  <Form.Label>Due Date (Optional)</Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    id="isAnonymous"
                    label="Anonymous Reviews (recommended)"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                  />
                  <Form.Text className="text-muted">
                    When enabled, students won't see who reviewed their submission
                  </Form.Text>
                </Form.Group>
                
                {error && (
                  <Alert variant="danger" className="mt-3">
                    {error}
                  </Alert>
                )}
                
                {assignmentSuccess && (
                  <Alert variant="success" className="mt-3">
                    <Alert.Heading>Peer Reviews Assigned Successfully</Alert.Heading>
                    <p>
                      {assignmentResult.count} peer reviews have been assigned.
                      Students will be notified about their review assignments.
                    </p>
                  </Alert>
                )}
                
                <div className="d-flex justify-content-end mt-4">
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={assigning || submissions.length < 2}
                  >
                    {assigning ? (
                      <>
                        <Spinner as="span" animation="border" size="sm" className="me-2" />
                        Assigning...
                      </>
                    ) : (
                      'Assign Peer Reviews'
                    )}
                  </Button>
                </div>
                
                {submissions.length < 2 && (
                  <Alert variant="warning" className="mt-3">
                    At least 2 submissions are required to assign peer reviews.
                  </Alert>
                )}
              </Form>
            </Card.Body>
          </Card>
        </div>
        
        <div className="col-md-4">
          <Card>
            <Card.Header>
              <h5 className="mb-0">Peer Review Status</h5>
            </Card.Header>
            <Card.Body>
              {loadingReviews ? (
                <div className="text-center my-3">
                  <Spinner animation="border" size="sm" />
                  <p className="mt-2">Loading reviews...</p>
                </div>
              ) : existingReviews.length > 0 ? (
                <div className="review-status">
                  <div className="status-summary mb-3">
                    <div className="progress">
                      <div 
                        className="progress-bar bg-success" 
                        role="progressbar" 
                        style={{ width: `${(stats.completedReviews / stats.totalReviews) * 100}%` }}
                        aria-valuenow={(stats.completedReviews / stats.totalReviews) * 100}
                        aria-valuemin="0" 
                        aria-valuemax="100"
                      >
                        {stats.completedReviews} Completed
                      </div>
                      <div 
                        className="progress-bar bg-warning" 
                        role="progressbar" 
                        style={{ width: `${(stats.pendingReviews / stats.totalReviews) * 100}%` }}
                        aria-valuenow={(stats.pendingReviews / stats.totalReviews) * 100}
                        aria-valuemin="0" 
                        aria-valuemax="100"
                      >
                        {stats.pendingReviews} Pending
                      </div>
                      <div 
                        className="progress-bar bg-danger" 
                        role="progressbar" 
                        style={{ width: `${(stats.disputedReviews / stats.totalReviews) * 100}%` }}
                        aria-valuenow={(stats.disputedReviews / stats.totalReviews) * 100}
                        aria-valuemin="0" 
                        aria-valuemax="100"
                      >
                        {stats.disputedReviews} Disputed
                      </div>
                    </div>
                  </div>
                  
                  <h6>Review Status by Student</h6>
                  <Table striped bordered hover size="sm">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Assigned</th>
                        <th>Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from(new Set(existingReviews.map(r => r.reviewerId._id))).map(reviewerId => {
                        const reviewer = existingReviews.find(r => r.reviewerId._id === reviewerId).reviewerId;
                        const assignedCount = existingReviews.filter(r => r.reviewerId._id === reviewerId).length;
                        const completedCount = existingReviews.filter(
                          r => r.reviewerId._id === reviewerId && 
                          (r.status === 'completed' || r.status === 'disputed' || r.status === 'resolved')
                        ).length;
                        
                        return (
                          <tr key={reviewerId}>
                            <td>{reviewer.name}</td>
                            <td>{assignedCount}</td>
                            <td>{completedCount}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <p className="text-muted">No peer reviews have been assigned yet.</p>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PeerReviewAssignment;
