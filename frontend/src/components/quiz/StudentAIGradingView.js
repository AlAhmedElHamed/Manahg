import React, { useState } from 'react';
import { 
  Card, Alert, Button, Modal, Form, 
  Badge, Spinner, Row, Col 
} from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import gradingService from '../../../services/gradingService';
import './StudentAIGradingView.css';

/**
 * Student AI Grading View Component
 * 
 * Allows students to view AI-graded essays and submit appeals
 */
const StudentAIGradingView = ({ quizAttempt, onAppealSubmitted }) => {
  const { t } = useTranslation('courses');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [appealReason, setAppealReason] = useState('');
  const [submittingAppeal, setSubmittingAppeal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Check if there are any AI-graded questions
  const aiGradedQuestions = quizAttempt?.answers?.filter(
    answer => answer.gradedBy === 'ai' && 
    (answer.questionType === 'essay' || answer.questionType === 'short_answer')
  ) || [];
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  };
  
  // Get appeal status badge
  const getAppealStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge bg="warning">Appeal Pending</Badge>;
      case 'approved':
        return <Badge bg="success">Appeal Approved</Badge>;
      case 'rejected':
        return <Badge bg="danger">Appeal Rejected</Badge>;
      default:
        return null;
    }
  };
  
  // Open appeal modal
  const handleOpenAppeal = (question) => {
    setSelectedQuestion(question);
    setAppealReason('');
    setShowAppealModal(true);
  };
  
  // Submit appeal
  const handleSubmitAppeal = async () => {
    if (!appealReason.trim()) {
      setError('Please provide a reason for your appeal.');
      return;
    }
    
    try {
      setSubmittingAppeal(true);
      setError('');
      
      await gradingService.submitGradingAppeal(quizAttempt._id, selectedQuestion.questionId, {
        reason: appealReason
      });
      
      setSuccess('Your appeal has been submitted successfully.');
      setShowAppealModal(false);
      setSubmittingAppeal(false);
      
      if (onAppealSubmitted) {
        onAppealSubmitted(selectedQuestion.questionId, appealReason);
      }
    } catch (err) {
      console.error('Error submitting appeal:', err);
      setError(err.message || 'Failed to submit appeal');
      setSubmittingAppeal(false);
    }
  };
  
  if (aiGradedQuestions.length === 0) {
    return null;
  }
  
  return (
    <div className="student-ai-grading-view">
      <Card className="mb-4">
        <Card.Header>
          <h4 className="mb-0">
            <i className="fas fa-robot me-2"></i>
            AI-Graded Questions
          </h4>
        </Card.Header>
        
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Alert variant="info" className="ai-grading-info">
            <div className="d-flex align-items-center">
              <div className="ai-icon">
                <i className="fas fa-robot"></i>
              </div>
              <div>
                <h5>About AI Grading</h5>
                <p className="mb-0">
                  Some of your essay or short answer questions have been graded using artificial intelligence. 
                  If you believe your grade is incorrect, you can submit an appeal for instructor review.
                </p>
              </div>
            </div>
          </Alert>
          
          <div className="ai-graded-questions">
            {aiGradedQuestions.map((answer, index) => (
              <Card key={index} className="question-card mb-3">
                <Card.Body>
                  <div className="question-header d-flex justify-content-between align-items-start">
                    <h5 className="question-title">{answer.questionText}</h5>
                    <div className="question-score">
                      <span className="score-label">Score:</span>
                      <span className="score-value">{answer.score} / {answer.maxScore}</span>
                    </div>
                  </div>
                  
                  <div className="question-content">
                    <div className="answer-section">
                      <h6>Your Answer:</h6>
                      <div className="answer-text">
                        {answer.textAnswer || 'No answer provided'}
                      </div>
                    </div>
                    
                    <div className="feedback-section">
                      <h6>Feedback:</h6>
                      <div className="feedback-text">
                        {answer.feedback || 'No feedback provided'}
                      </div>
                    </div>
                    
                    {answer.appeal && (
                      <div className="appeal-section">
                        <h6>Your Appeal:</h6>
                        <Alert variant={
                          answer.appeal.status === 'approved' ? 'success' : 
                          answer.appeal.status === 'rejected' ? 'danger' : 
                          'warning'
                        }>
                          <div className="appeal-status">
                            Status: {getAppealStatusBadge(answer.appeal.status)}
                          </div>
                          
                          <div className="appeal-reason mt-2">
                            <strong>Your reason:</strong> {answer.appeal.reason}
                          </div>
                          
                          {answer.appeal.response && (
                            <div className="appeal-response mt-2">
                              <strong>Instructor response:</strong> {answer.appeal.response}
                            </div>
                          )}
                          
                          <div className="appeal-date mt-2">
                            Submitted: {formatDate(answer.appeal.submittedAt)}
                          </div>
                        </Alert>
                      </div>
                    )}
                  </div>
                  
                  <div className="question-footer">
                    {!answer.appeal && (
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => handleOpenAppeal(answer)}
                      >
                        <i className="fas fa-gavel me-1"></i>
                        Appeal This Grade
                      </Button>
                    )}
                  </div>
                </Card.Body>
              </Card>
            ))}
          </div>
        </Card.Body>
      </Card>
      
      {/* Appeal Modal */}
      <Modal
        show={showAppealModal}
        onHide={() => setShowAppealModal(false)}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <Modal.Title>Appeal AI Grading</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {selectedQuestion && (
            <div className="appeal-form">
              <Alert variant="info">
                <i className="fas fa-info-circle me-2"></i>
                Your appeal will be reviewed by your instructor. Please provide a clear explanation of why you believe your grade should be reconsidered.
              </Alert>
              
              <div className="question-summary mb-3">
                <div className="summary-item">
                  <div className="summary-label">Question:</div>
                  <div className="summary-value">{selectedQuestion.questionText}</div>
                </div>
                
                <div className="summary-item">
                  <div className="summary-label">Your Score:</div>
                  <div className="summary-value">{selectedQuestion.score} / {selectedQuestion.maxScore}</div>
                </div>
              </div>
              
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Reason for Appeal</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    value={appealReason}
                    onChange={(e) => setAppealReason(e.target.value)}
                    placeholder="Explain why you believe your answer deserves a different grade..."
                  />
                  <Form.Text className="text-muted">
                    Be specific and reference the grading criteria if possible.
                  </Form.Text>
                </Form.Group>
              </Form>
            </div>
          )}
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAppealModal(false)}>
            Cancel
          </Button>
          
          <Button 
            variant="primary"
            onClick={handleSubmitAppeal}
            disabled={submittingAppeal || !appealReason.trim()}
          >
            {submittingAppeal ? (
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
            ) : (
              'Submit Appeal'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default StudentAIGradingView;

