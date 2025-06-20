import React, { useState, useEffect } from 'react';
import { 
  Card, Button, Alert, Spinner, 
  Tab, Tabs, Badge, Table, 
  Modal, Form, Row, Col
} from 'react-bootstrap';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import './AIEssayGrading.css';

/**
 * AI Essay Grading Component
 * 
 * Allows instructors to review and manage AI-graded essays
 */
const AIEssayGrading = ({ quizId, attemptId }) => {
  const { t } = useTranslation('courses');
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [attempt, setAttempt] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [gradedQuestions, setGradedQuestions] = useState([]);
  
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewScore, setReviewScore] = useState(0);
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [processingReview, setProcessingReview] = useState(false);
  
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [appealResponse, setAppealResponse] = useState('');
  const [processingAppeal, setProcessingAppeal] = useState(false);
  
  // Load quiz attempt data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Get quiz attempt
        const attemptResponse = await axios.get(`/api/quiz-attempts/${attemptId}`);
        setAttempt(attemptResponse.data);
        
        // Get quiz
        const quizResponse = await axios.get(`/api/quizzes/${quizId}`);
        setQuiz(quizResponse.data);
        
        // Check if there are essay questions that need grading
        const essayQuestions = quizResponse.data.questions.filter(
          q => q.questionType === 'essay' || q.questionType === 'short_answer'
        );
        
        if (essayQuestions.length === 0) {
          setError('This quiz does not contain any essay or short answer questions.');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading quiz data:', err);
        setError(err.response?.data?.message || 'Failed to load quiz data');
        setLoading(false);
      }
    };
    
    if (quizId && attemptId) {
      loadData();
    }
  }, [quizId, attemptId]);
  
  // Grade essays with AI
  const handleGradeEssays = async () => {
    try {
      setGrading(true);
      setError('');
      setSuccess('');
      
      const response = await axios.post(`/api/quiz-attempts/${attemptId}/ai-grade`);
      
      setGradedQuestions(response.data.gradedQuestions);
      setSuccess('Essays graded successfully with AI');
      setGrading(false);
    } catch (err) {
      console.error('Error grading essays with AI:', err);
      setError(err.response?.data?.message || 'Failed to grade essays with AI');
      setGrading(false);
    }
  };
  
  // Open review modal
  const handleOpenReview = (question) => {
    setSelectedQuestion(question);
    setReviewScore(question.aiScore);
    setReviewFeedback(question.feedback);
    setShowReviewModal(true);
  };
  
  // Accept AI grading
  const handleAcceptGrading = async () => {
    try {
      setProcessingReview(true);
      
      await axios.post(`/api/quiz-attempts/${attemptId}/questions/${selectedQuestion.questionId}/process-ai-grade`, {
        accept: true
      });
      
      // Update the question in the list
      setGradedQuestions(prev => prev.map(q => {
        if (q.questionId === selectedQuestion.questionId) {
          return {
            ...q,
            status: 'accepted'
          };
        }
        return q;
      }));
      
      setShowReviewModal(false);
      setProcessingReview(false);
      setSuccess('AI grading accepted');
    } catch (err) {
      console.error('Error accepting AI grading:', err);
      setError(err.response?.data?.message || 'Failed to accept AI grading');
      setProcessingReview(false);
    }
  };
  
  // Modify and accept AI grading
  const handleModifyAndAccept = async () => {
    try {
      setProcessingReview(true);
      
      await axios.post(`/api/quiz-attempts/${attemptId}/questions/${selectedQuestion.questionId}/process-ai-grade`, {
        accept: true,
        score: reviewScore,
        feedback: reviewFeedback
      });
      
      // Update the question in the list
      setGradedQuestions(prev => prev.map(q => {
        if (q.questionId === selectedQuestion.questionId) {
          return {
            ...q,
            aiScore: reviewScore,
            feedback: reviewFeedback,
            status: 'modified'
          };
        }
        return q;
      }));
      
      setShowReviewModal(false);
      setProcessingReview(false);
      setSuccess('AI grading modified and accepted');
    } catch (err) {
      console.error('Error modifying AI grading:', err);
      setError(err.response?.data?.message || 'Failed to modify AI grading');
      setProcessingReview(false);
    }
  };
  
  // Reject AI grading
  const handleRejectGrading = async () => {
    try {
      setProcessingReview(true);
      
      await axios.post(`/api/quiz-attempts/${attemptId}/questions/${selectedQuestion.questionId}/process-ai-grade`, {
        accept: false,
        score: reviewScore,
        feedback: reviewFeedback
      });
      
      // Update the question in the list
      setGradedQuestions(prev => prev.map(q => {
        if (q.questionId === selectedQuestion.questionId) {
          return {
            ...q,
            status: 'rejected',
            score: reviewScore,
            feedback: reviewFeedback
          };
        }
        return q;
      }));
      
      setShowReviewModal(false);
      setProcessingReview(false);
      setSuccess('AI grading rejected and manually graded');
    } catch (err) {
      console.error('Error rejecting AI grading:', err);
      setError(err.response?.data?.message || 'Failed to reject AI grading');
      setProcessingReview(false);
    }
  };
  
  // Open appeal modal
  const handleOpenAppeal = (question) => {
    setSelectedQuestion(question);
    setAppealResponse('');
    setShowAppealModal(true);
  };
  
  // Process appeal
  const handleProcessAppeal = async (approved) => {
    try {
      setProcessingAppeal(true);
      
      await axios.post(`/api/quiz-attempts/${attemptId}/questions/${selectedQuestion.questionId}/process-appeal`, {
        approved,
        score: approved ? reviewScore : selectedQuestion.aiScore,
        feedback: approved ? reviewFeedback : selectedQuestion.feedback,
        response: appealResponse
      });
      
      // Update the question in the list
      setGradedQuestions(prev => prev.map(q => {
        if (q.questionId === selectedQuestion.questionId) {
          return {
            ...q,
            status: approved ? 'appeal_approved' : 'appeal_rejected',
            appealResponse,
            ...(approved ? { score: reviewScore, feedback: reviewFeedback } : {})
          };
        }
        return q;
      }));
      
      setShowAppealModal(false);
      setProcessingAppeal(false);
      setSuccess(`Appeal ${approved ? 'approved' : 'rejected'}`);
    } catch (err) {
      console.error('Error processing appeal:', err);
      setError(err.response?.data?.message || 'Failed to process appeal');
      setProcessingAppeal(false);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };
  
  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'ai_graded':
        return <Badge bg="info">AI Graded</Badge>;
      case 'accepted':
        return <Badge bg="success">Accepted</Badge>;
      case 'modified':
        return <Badge bg="primary">Modified</Badge>;
      case 'rejected':
        return <Badge bg="warning">Manually Graded</Badge>;
      case 'appeal_pending':
        return <Badge bg="secondary">Appeal Pending</Badge>;
      case 'appeal_approved':
        return <Badge bg="success">Appeal Approved</Badge>;
      case 'appeal_rejected':
        return <Badge bg="danger">Appeal Rejected</Badge>;
      default:
        return <Badge bg="secondary">Not Graded</Badge>;
    }
  };
  
  // Get confidence badge
  const getConfidenceBadge = (confidenceScore) => {
    if (confidenceScore >= 0.8) {
      return <Badge bg="success">High Confidence</Badge>;
    } else if (confidenceScore >= 0.5) {
      return <Badge bg="warning">Medium Confidence</Badge>;
    } else {
      return <Badge bg="danger">Low Confidence</Badge>;
    }
  };
  
  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }
  
  return (
    <div className="ai-essay-grading">
      <Card className="mb-4">
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h3 className="mb-0">AI Essay Grading</h3>
            
            <Button 
              variant="primary" 
              onClick={handleGradeEssays}
              disabled={grading}
            >
              {grading ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                  />
                  Grading Essays...
                </>
              ) : (
                <>
                  <i className="fas fa-robot me-2"></i>
                  Grade Essays with AI
                </>
              )}
            </Button>
          </div>
        </Card.Header>
        
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          {!gradedQuestions || gradedQuestions.length === 0 ? (
            <Alert variant="info">
              <i className="fas fa-info-circle me-2"></i>
              No AI-graded essays yet. Click the "Grade Essays with AI" button to start grading.
            </Alert>
          ) : (
            <Tabs defaultActiveKey="graded" id="essay-grading-tabs">
              <Tab eventKey="graded" title="AI Graded Essays">
                <div className="tab-content-container">
                  <Table responsive className="ai-graded-table">
                    <thead>
                      <tr>
                        <th>Question</th>
                        <th>AI Score</th>
                        <th>Original Score</th>
                        <th>Confidence</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gradedQuestions.map(question => (
                        <tr key={question.questionId}>
                          <td>
                            <div className="question-text-truncate">
                              {question.questionText}
                            </div>
                          </td>
                          <td>{question.aiScore}</td>
                          <td>{question.originalScore}</td>
                          <td>
                            {getConfidenceBadge(question.confidenceScore)}
                            <div className="confidence-value">
                              {Math.round(question.confidenceScore * 100)}%
                            </div>
                          </td>
                          <td>{getStatusBadge(question.status)}</td>
                          <td>
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => handleOpenReview(question)}
                              className="me-1"
                            >
                              <i className="fas fa-eye"></i>
                            </Button>
                            
                            {question.status === 'appeal_pending' && (
                              <Button 
                                variant="outline-warning" 
                                size="sm"
                                onClick={() => handleOpenAppeal(question)}
                              >
                                <i className="fas fa-gavel"></i>
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Tab>
              
              <Tab eventKey="appeals" title="Student Appeals">
                <div className="tab-content-container">
                  {gradedQuestions.filter(q => q.status === 'appeal_pending').length === 0 ? (
                    <Alert variant="info">
                      <i className="fas fa-info-circle me-2"></i>
                      No pending appeals from students.
                    </Alert>
                  ) : (
                    <Table responsive className="appeals-table">
                      <thead>
                        <tr>
                          <th>Question</th>
                          <th>AI Score</th>
                          <th>Appeal Reason</th>
                          <th>Submitted</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gradedQuestions
                          .filter(q => q.status === 'appeal_pending')
                          .map(question => (
                            <tr key={question.questionId}>
                              <td>
                                <div className="question-text-truncate">
                                  {question.questionText}
                                </div>
                              </td>
                              <td>{question.aiScore}</td>
                              <td>
                                <div className="appeal-reason-truncate">
                                  {question.appeal?.reason || 'No reason provided'}
                                </div>
                              </td>
                              <td>{formatDate(question.appeal?.submittedAt)}</td>
                              <td>
                                <Button 
                                  variant="outline-primary" 
                                  size="sm"
                                  onClick={() => handleOpenAppeal(question)}
                                  className="me-1"
                                >
                                  <i className="fas fa-gavel"></i> Review
                                </Button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </Table>
                  )}
                </div>
              </Tab>
            </Tabs>
          )}
        </Card.Body>
      </Card>
      
      {/* Review Modal */}
      <Modal
        show={showReviewModal}
        onHide={() => setShowReviewModal(false)}
        size="lg"
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title>Review AI Grading</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {selectedQuestion && (
            <div className="ai-grading-review">
              <div className="review-section">
                <h5>Question</h5>
                <div className="question-content">
                  {selectedQuestion.questionText}
                </div>
              </div>
              
              <div className="review-section">
                <h5>Student Answer</h5>
                <div className="answer-content">
                  {attempt?.answers?.find(a => a.questionId === selectedQuestion.questionId)?.textAnswer || 'No answer provided'}
                </div>
              </div>
              
              <div className="review-section">
                <h5>AI Grading Result</h5>
                <Row>
                  <Col md={4}>
                    <div className="grading-score">
                      <div className="score-label">AI Score:</div>
                      <div className="score-value">{selectedQuestion.aiScore}</div>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="grading-score">
                      <div className="score-label">Confidence:</div>
                      <div className="score-value">
                        {getConfidenceBadge(selectedQuestion.confidenceScore)}
                      </div>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="grading-score">
                      <div className="score-label">Status:</div>
                      <div className="score-value">
                        {getStatusBadge(selectedQuestion.status)}
                      </div>
                    </div>
                  </Col>
                </Row>
                
                <div className="ai-feedback mt-3">
                  <div className="feedback-label">AI Feedback:</div>
                  <div className="feedback-content">
                    {selectedQuestion.feedback}
                  </div>
                </div>
                
                {selectedQuestion.breakdown && selectedQuestion.breakdown.length > 0 && (
                  <div className="ai-breakdown mt-3">
                    <div className="breakdown-label">Scoring Breakdown:</div>
                    <Table responsive size="sm" className="breakdown-table">
                      <thead>
                        <tr>
                          <th>Criterion</th>
                          <th>Score</th>
                          <th>Feedback</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedQuestion.breakdown.map((item, index) => (
                          <tr key={index}>
                            <td>{item.criterion}</td>
                            <td>{item.score}</td>
                            <td>{item.feedback}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </div>
              
              <div className="review-section">
                <h5>Instructor Review</h5>
                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label>Score</Form.Label>
                    <Form.Control
                      type="number"
                      value={reviewScore}
                      onChange={(e) => setReviewScore(parseFloat(e.target.value))}
                      min="0"
                      max={quiz?.questions?.find(q => q._id === selectedQuestion.questionId)?.points || 10}
                    />
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Feedback</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      value={reviewFeedback}
                      onChange={(e) => setReviewFeedback(e.target.value)}
                    />
                  </Form.Group>
                </Form>
              </div>
            </div>
          )}
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReviewModal(false)}>
            Cancel
          </Button>
          
          <Button 
            variant="success"
            onClick={handleAcceptGrading}
            disabled={processingReview}
          >
            Accept AI Grading
          </Button>
          
          <Button 
            variant="primary"
            onClick={handleModifyAndAccept}
            disabled={processingReview}
          >
            Modify & Accept
          </Button>
          
          <Button 
            variant="warning"
            onClick={handleRejectGrading}
            disabled={processingReview}
          >
            Grade Manually
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Appeal Modal */}
      <Modal
        show={showAppealModal}
        onHide={() => setShowAppealModal(false)}
        size="lg"
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title>Review Student Appeal</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {selectedQuestion && (
            <div className="appeal-review">
              <div className="review-section">
                <h5>Question</h5>
                <div className="question-content">
                  {selectedQuestion.questionText}
                </div>
              </div>
              
              <div className="review-section">
                <h5>Student Answer</h5>
                <div className="answer-content">
                  {attempt?.answers?.find(a => a.questionId === selectedQuestion.questionId)?.textAnswer || 'No answer provided'}
                </div>
              </div>
              
              <div className="review-section">
                <h5>AI Grading Result</h5>
                <Row>
                  <Col md={6}>
                    <div className="grading-score">
                      <div className="score-label">AI Score:</div>
                      <div className="score-value">{selectedQuestion.aiScore}</div>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="grading-score">
                      <div className="score-label">Confidence:</div>
                      <div className="score-value">
                        {getConfidenceBadge(selectedQuestion.confidenceScore)}
                      </div>
                    </div>
                  </Col>
                </Row>
                
                <div className="ai-feedback mt-3">
                  <div className="feedback-label">AI Feedback:</div>
                  <div className="feedback-content">
                    {selectedQuestion.feedback}
                  </div>
                </div>
              </div>
              
              <div className="review-section">
                <h5>Student Appeal</h5>
                <Alert variant="warning">
                  <div className="appeal-reason">
                    <div className="reason-label">Appeal Reason:</div>
                    <div className="reason-content">
                      {selectedQuestion.appeal?.reason || 'No reason provided'}
                    </div>
                  </div>
                  <div className="appeal-date mt-2">
                    Submitted: {formatDate(selectedQuestion.appeal?.submittedAt)}
                  </div>
                </Alert>
              </div>
              
              <div className="review-section">
                <h5>Instructor Response</h5>
                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label>Response to Student</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={appealResponse}
                      onChange={(e) => setAppealResponse(e.target.value)}
                      placeholder="Provide feedback on why you're approving or rejecting this appeal..."
                    />
                  </Form.Group>
                  
                  <div className="revised-grading">
                    <h6>Revised Grading (if approving appeal)</h6>
                    <Form.Group className="mb-3">
                      <Form.Label>Score</Form.Label>
                      <Form.Control
                        type="number"
                        value={reviewScore}
                        onChange={(e) => setReviewScore(parseFloat(e.target.value))}
                        min="0"
                        max={quiz?.questions?.find(q => q._id === selectedQuestion.questionId)?.points || 10}
                      />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Feedback</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={reviewFeedback}
                        onChange={(e) => setReviewFeedback(e.target.value)}
                      />
                    </Form.Group>
                  </div>
                </Form>
              </div>
            </div>
          )}
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAppealModal(false)}>
            Cancel
          </Button>
          
          <Button 
            variant="danger"
            onClick={() => handleProcessAppeal(false)}
            disabled={processingAppeal || !appealResponse}
          >
            Reject Appeal
          </Button>
          
          <Button 
            variant="success"
            onClick={() => handleProcessAppeal(true)}
            disabled={processingAppeal || !appealResponse}
          >
            Approve Appeal
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AIEssayGrading;

