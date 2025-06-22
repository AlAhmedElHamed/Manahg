import React, { useState, useEffect } from 'react';
import { 
  Card, Form, Button, Alert, Spinner, 
  ProgressBar, Badge, Tab, Tabs
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import PeerReviewService from '../../services/peer-review.service';
import './PeerReviewForm.css';
 


/**
 * PeerReviewForm Component
 * 
 * Allows students to complete peer reviews for assignments
 */
const PeerReviewForm = () => {
  const { reviewId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // State for peer review data
  const [peerReview, setPeerReview] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for review form
  const [reviewContent, setReviewContent] = useState('');
  const [rating, setRating] = useState(0);
  const [rubricScores, setRubricScores] = useState([]);
  const [strengths, setStrengths] = useState(['', '', '']);
  const [improvements, setImprovements] = useState(['', '', '']);
  const [reviewDuration, setReviewDuration] = useState(0);
  const [startTime, setStartTime] = useState(null);
  
  // State for submission
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  
  // Fetch peer review data
  useEffect(() => {
    const fetchPeerReviewData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch peer review using PeerReviewService
        const peerReviewData = await PeerReviewService.getPeerReview(reviewId);
        setPeerReview(peerReviewData);
        setAssignment(peerReviewData.assignmentId);
        setSubmission(peerReviewData.submissionId);
        
        // Initialize rubric scores if available
        if (peerReviewData.assignmentId.rubric && peerReviewData.assignmentId.rubric.length > 0) {
          const initialRubricScores = peerReviewData.assignmentId.rubric.map(criteria => ({
            criteriaId: criteria._id,
            score: 0,
            feedback: ''
          }));
          
          setRubricScores(initialRubricScores);
        }
        
        // Start timer
        setStartTime(new Date());
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching peer review data:', err);
        setError(err.response?.data?.message || 'Failed to fetch peer review data');
        setLoading(false);
      }
    };
    
    fetchPeerReviewData();
    
    // Set up timer interval
    const timerInterval = setInterval(() => {
      if (startTime) {
        const elapsed = Math.floor((new Date() - startTime) / 1000 / 60); // minutes
        setReviewDuration(elapsed);
      }
    }, 60000); // Update every minute
    
    return () => clearInterval(timerInterval);
  }, [reviewId]);
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!reviewContent.trim()) {
      setSubmitError('Please provide review content');
      return;
    }
    
    if (rating === 0) {
      setSubmitError('Please provide a rating');
      return;
    }
    
    // Filter out empty strengths and improvements
    const filteredStrengths = strengths.filter(s => s.trim() !== '');
    const filteredImprovements = improvements.filter(i => i.trim() !== '');
    
    if (filteredStrengths.length === 0) {
      setSubmitError('Please provide at least one strength');
      return;
    }
    
    if (filteredImprovements.length === 0) {
      setSubmitError('Please provide at least one area for improvement');
      return;
    }
    
    // Validate rubric scores if available
    if (rubricScores.length > 0) {
      const invalidRubric = rubricScores.some(score => score.score === 0);
      
      if (invalidRubric) {
        setSubmitError('Please provide a score for all rubric criteria');
        return;
      }
    }
    
    try {
      setSubmitting(true);
      setSubmitError('');
      
      // Submit peer review
      const response = await axios.post(`/api/peer-reviews/${reviewId}/submit`, {
        reviewContent,
        rating,
        rubricScores,
        strengths: filteredStrengths,
        improvements: filteredImprovements,
        reviewDuration
      });
      
      setPeerReview(response.data);
      setSubmitSuccess(true);
      setSubmitting(false);
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate(`/courses/${peerReview.courseId._id}/assignments/${peerReview.assignmentId._id}/peer-reviews`);
      }, 3000);
    } catch (err) {
      console.error('Error submitting peer review:', err);
      setSubmitError(err.response?.data?.message || 'Failed to submit peer review');
      setSubmitting(false);
    }
  };
  
  // Handle rubric score change
  const handleRubricScoreChange = (criteriaId, score) => {
    setRubricScores(prevScores => {
      return prevScores.map(item => {
        if (item.criteriaId === criteriaId) {
          return { ...item, score };
        }
        return item;
      });
    });
  };
  
  // Handle rubric feedback change
  const handleRubricFeedbackChange = (criteriaId, feedback) => {
    setRubricScores(prevScores => {
      return prevScores.map(item => {
        if (item.criteriaId === criteriaId) {
          return { ...item, feedback };
        }
        return item;
      });
    });
  };
  
  // Handle strength change
  const handleStrengthChange = (index, value) => {
    // Create a copy of the current strengths array
    const updatedStrengths = [...strengths];
    updatedStrengths[index] = value;
    setStrengths(updatedStrengths);
  };
  
  // Handle improvement change
  const handleImprovementChange = (index, value) => {
    // Create a copy of the current improvements array
    const updatedImprovements = [...improvements];
    updatedImprovements[index] = value;
    setImprovements(updatedImprovements);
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
  
  if (peerReview.status === 'completed' || peerReview.status === 'disputed' || peerReview.status === 'resolved') {
    return (
      <Alert variant="info">
        <Alert.Heading>Review Already Submitted</Alert.Heading>
        <p>You have already submitted this peer review.</p>
        <Button 
          variant="primary" 
          onClick={() => navigate(`/courses/${peerReview.courseId._id}/assignments/${peerReview.assignmentId._id}/peer-reviews`)}
        >
          Back to Peer Reviews
        </Button>
      </Alert>
    );
  }
  
  return (
    <div className="peer-review-form">
      <h2>Peer Review</h2>
      <p className="text-muted">
        Review submission for {assignment.title}
      </p>
      
      <div className="row">
        <div className="col-lg-8">
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Submission Details</h5>
            </Card.Header>
            <Card.Body>
              <Tabs defaultActiveKey="submission" className="mb-3">
                <Tab eventKey="submission" title="Submission">
                  <div className="submission-content">
                    <h6>Submission Content</h6>
                    <div className="submission-text p-3 border rounded bg-light">
                      {submission.content}
                    </div>
                    
                    {submission.attachments && submission.attachments.length > 0 && (
                      <div className="submission-attachments mt-3">
                        <h6>Attachments</h6>
                        <ul className="list-group">
                          {submission.attachments.map((attachment, index) => (
                            <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                              <div>
                                <i className="fas fa-paperclip me-2"></i>
                                {attachment.originalname}
                              </div>
                              <a 
                                href={`/api/assignments/attachments/${attachment.filename}`} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="btn btn-sm btn-outline-primary"
                              >
                                <i className="fas fa-download me-1"></i>
                                Download
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Tab>
                <Tab eventKey="assignment" title="Assignment Details">
                  <div className="assignment-details">
                    <h6>{assignment.title}</h6>
                    <div className="assignment-description mb-3">
                      {assignment.description}
                    </div>
                    
                    <div className="assignment-meta">
                      <Badge bg="info" className="me-2">
                        <i className="fas fa-star me-1"></i>
                        {assignment.points} Points
                      </Badge>
                      <Badge bg="secondary">
                        <i className="fas fa-clock me-1"></i>
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </Badge>
                    </div>
                  </div>
                </Tab>
                <Tab eventKey="rubric" title="Rubric">
                  <div className="rubric-details">
                    {assignment.rubric && assignment.rubric.length > 0 ? (
                      <div className="rubric-criteria">
                        <h6>Grading Rubric</h6>
                        <div className="table-responsive">
                          <table className="table table-bordered">
                            <thead>
                              <tr>
                                <th>Criteria</th>
                                <th>Description</th>
                                <th>Points</th>
                              </tr>
                            </thead>
                            <tbody>
                              {assignment.rubric.map(criteria => (
                                <tr key={criteria._id}>
                                  <td>{criteria.name}</td>
                                  <td>{criteria.description}</td>
                                  <td>{criteria.points}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted">No rubric available for this assignment.</p>
                    )}
                  </div>
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h5 className="mb-0">Your Review</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-4">
                  <Form.Label>Overall Feedback</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    placeholder="Provide detailed feedback on the submission..."
                    required
                  />
                </Form.Group>
                
                <Form.Group className="mb-4">
                  <Form.Label>Overall Rating</Form.Label>
                  <div className="rating-stars mb-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <span 
                        key={star} 
                        className={`star ${rating >= star ? 'active' : ''}`}
                        onClick={() => setRating(star)}
                      >
                        <i className="fas fa-star"></i>
                      </span>
                    ))}
                  </div>
                  <div className="rating-label">
                    {rating === 1 && 'Poor'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Good'}
                    {rating === 4 && 'Very Good'}
                    {rating === 5 && 'Excellent'}
                  </div>
                </Form.Group>
                
                <div className="row mb-4">
                  <div className="col-md-6">
                    <Form.Group>
                      <Form.Label>Strengths</Form.Label>
                      {strengths.map((strength, index) => (
                        <Form.Control
                          key={index}
                          type="text"
                          className="mb-2"
                          value={strength}
                          onChange={(e) => handleStrengthChange(index, e.target.value)}
                          placeholder={`Strength ${index + 1}`}
                        />
                      ))}
                      <Form.Text className="text-muted">
                        Identify at least one strength of this submission.
                      </Form.Text>
                    </Form.Group>
                  </div>
                  
                  <div className="col-md-6">
                    <Form.Group>
                      <Form.Label>Areas for Improvement</Form.Label>
                      {improvements.map((improvement, index) => (
                        <Form.Control
                          key={index}
                          type="text"
                          className="mb-2"
                          value={improvement}
                          onChange={(e) => handleImprovementChange(index, e.target.value)}
                          placeholder={`Improvement ${index + 1}`}
                        />
                      ))}
                      <Form.Text className="text-muted">
                        Suggest at least one area for improvement.
                      </Form.Text>
                    </Form.Group>
                  </div>
                </div>
                
                {rubricScores.length > 0 && (
                  <div className="rubric-scoring mb-4">
                    <h6>Rubric Scoring</h6>
                    {rubricScores.map((rubricItem, index) => {
                      const criteria = assignment.rubric.find(c => c._id === rubricItem.criteriaId);
                      
                      return (
                        <div key={rubricItem.criteriaId} className="rubric-item mb-3 p-3 border rounded">
                          <div className="rubric-item-header mb-2">
                            <strong>{criteria.name}</strong> - {criteria.points} points
                          </div>
                          <div className="rubric-item-description mb-2">
                            {criteria.description}
                          </div>
                          <div className="rubric-item-scoring mb-2">
                            <Form.Label>Score (0-{criteria.points})</Form.Label>
                            <Form.Range
                              min={0}
                              max={criteria.points}
                              step={1}
                              value={rubricItem.score}
                              onChange={(e) => handleRubricScoreChange(rubricItem.criteriaId, parseInt(e.target.value))}
                            />
                            <div className="d-flex justify-content-between">
                              <span>0</span>
                              <span>{criteria.points}</span>
                            </div>
                            <div className="text-center">
                              Selected: <strong>{rubricItem.score}</strong>
                            </div>
                          </div>
                          <Form.Group>
                            <Form.Label>Feedback for this criteria</Form.Label>
                            <Form.Control
                              as="textarea"
                              rows={2}
                              value={rubricItem.feedback}
                              onChange={(e) => handleRubricFeedbackChange(rubricItem.criteriaId, e.target.value)}
                              placeholder="Explain your score for this criteria..."
                            />
                          </Form.Group>
                        </div>
                      );
                    })}
                  </div>
                )}
                
                {submitError && (
                  <Alert variant="danger" className="mt-3">
                    {submitError}
                  </Alert>
                )}
                
                {submitSuccess && (
                  <Alert variant="success" className="mt-3">
                    <Alert.Heading>Review Submitted Successfully</Alert.Heading>
                    <p>
                      Thank you for completing this peer review. You will be redirected to your peer reviews page.
                    </p>
                  </Alert>
                )}
                
                <div className="d-flex justify-content-end mt-4">
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Spinner as="span" animation="border" size="sm" className="me-2" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Review'
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </div>
        
        <div className="col-lg-4">
          <Card className="mb-4 review-guidelines">
            <Card.Header>
              <h5 className="mb-0">Review Guidelines</h5>
            </Card.Header>
            <Card.Body>
              <div className="guideline-item mb-3">
                <h6><i className="fas fa-check-circle text-success me-2"></i>Be Constructive</h6>
                <p>
                  Provide feedback that helps your peer improve their work. 
                  Focus on specific aspects rather than general statements.
                </p>
              </div>
              
              <div className="guideline-item mb-3">
                <h6><i className="fas fa-balance-scale text-primary me-2"></i>Be Fair</h6>
                <p>
                  Evaluate the submission based on the assignment requirements and rubric,
                  not on personal preferences or biases.
                </p>
              </div>
              
              <div className="guideline-item mb-3">
                <h6><i className="fas fa-comment-dots text-info me-2"></i>Be Specific</h6>
                <p>
                  Point out exactly what works well and what could be improved.
                  Give examples and suggestions when possible.
                </p>
              </div>
              
              <div className="guideline-item">
                <h6><i className="fas fa-heart text-danger me-2"></i>Be Respectful</h6>
                <p>
                  Use a professional and respectful tone. Remember that the goal
                  is to help your peer learn and improve.
                </p>
              </div>
            </Card.Body>
          </Card>
          
          <Card className="review-progress">
            <Card.Header>
              <h5 className="mb-0">Review Progress</h5>
            </Card.Header>
            <Card.Body>
              <div className="time-spent mb-3">
                <h6>Time Spent</h6>
                <div className="d-flex align-items-center">
                  <i className="fas fa-clock text-muted me-2"></i>
                  <span>{reviewDuration} minutes</span>
                </div>
              </div>
              
              <div className="progress-tracker">
                <h6>Completion Progress</h6>
                <ProgressBar className="mb-3">
                  <ProgressBar 
                    variant="success" 
                    now={reviewContent ? 20 : 0} 
                    key={1} 
                  />
                  <ProgressBar 
                    variant="success" 
                    now={rating > 0 ? 20 : 0} 
                    key={2} 
                  />
                  <ProgressBar 
                    variant="success" 
                    now={strengths.filter(s => s.trim()).length > 0 ? 20 : 0} 
                    key={3} 
                  />
                  <ProgressBar 
                    variant="success" 
                    now={improvements.filter(i => i.trim()).length > 0 ? 20 : 0} 
                    key={4} 
                  />
                  <ProgressBar 
                    variant="success" 
                    now={rubricScores.length === 0 || !rubricScores.some(s => s.score === 0) ? 20 : 0} 
                    key={5} 
                  />
                </ProgressBar>
                
                <div className="progress-checklist">
                  <div className={`checklist-item ${reviewContent ? 'completed' : ''}`}>
                    <i className={`fas ${reviewContent ? 'fa-check-circle text-success' : 'fa-circle text-muted'} me-2`}></i>
                    Overall Feedback
                  </div>
                  <div className={`checklist-item ${rating > 0 ? 'completed' : ''}`}>
                    <i className={`fas ${rating > 0 ? 'fa-check-circle text-success' : 'fa-circle text-muted'} me-2`}></i>
                    Rating
                  </div>
                  <div className={`checklist-item ${strengths.filter(s => s.trim()).length > 0 ? 'completed' : ''}`}>
                    <i className={`fas ${strengths.filter(s => s.trim()).length > 0 ? 'fa-check-circle text-success' : 'fa-circle text-muted'} me-2`}></i>
                    Strengths
                  </div>
                  <div className={`checklist-item ${improvements.filter(i => i.trim()).length > 0 ? 'completed' : ''}`}>
                    <i className={`fas ${improvements.filter(i => i.trim()).length > 0 ? 'fa-check-circle text-success' : 'fa-circle text-muted'} me-2`}></i>
                    Areas for Improvement
                  </div>
                  <div className={`checklist-item ${rubricScores.length === 0 || !rubricScores.some(s => s.score === 0) ? 'completed' : ''}`}>
                    <i className={`fas ${rubricScores.length === 0 || !rubricScores.some(s => s.score === 0) ? 'fa-check-circle text-success' : 'fa-circle text-muted'} me-2`}></i>
                    Rubric Scoring
                  </div>
                </div>
              </div>
              
              {peerReview.dueDate && (
                <div className="due-date mt-3">
                  <h6>Due Date</h6>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-calendar-alt text-muted me-2"></i>
                    <span>{new Date(peerReview.dueDate).toLocaleDateString()} at {new Date(peerReview.dueDate).toLocaleTimeString()}</span>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PeerReviewForm;
