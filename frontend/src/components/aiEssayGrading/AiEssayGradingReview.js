import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Form } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import gradingService from '../../services/gradingService';

const AiEssayGradingReview = () => {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  
  const [submission, setSubmission] = useState(null);
  const [aiGrade, setAiGrade] = useState(null);
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState(null);
  const [instructorFeedback, setInstructorFeedback] = useState('');
  const [finalScore, setFinalScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchSubmission = async () => {
      try {
        setLoading(true);
        const submissionData = await gradingService.getSubmissionForReview(submissionId);
        setSubmission(submissionData);
        
        // Check if AI grading was already done
        if (submissionData.aiGrading) {
          setAiGrade(submissionData.aiGrading);
          setFinalScore(submissionData.aiGrading.score || 0);
          setInstructorFeedback(submissionData.instructorFeedback || '');
        }
      } catch (err) {
        console.error('Error fetching submission:', err);
        setError('Failed to load submission. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchSubmission();
  }, [submissionId]);

  const handleRequestAiGrading = async () => {
    try {
      setGrading(true);
      setError(null);
      
      const aiGradingResult = await gradingService.requestAIGrading(submissionId);
      setAiGrade(aiGradingResult);
      setFinalScore(aiGradingResult.score || 0);
    } catch (err) {
      console.error('Error requesting AI grading:', err);
      setError('Failed to generate AI grading. Please try again or grade manually.');
    } finally {
      setGrading(false);
    }
  };

  const handleSaveGrade = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      await gradingService.finalizeGrade(submissionId, {
        score: finalScore,
        instructorFeedback
      });
      
      setSuccess('Grade and feedback saved successfully!');
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate('/instructor/submissions');
      }, 2000);
    } catch (err) {
      console.error('Error saving grade:', err);
      setError('Failed to save grade and feedback. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-2">Loading submission...</p>
      </Container>
    );
  }

  if (!submission) {
    return (
      <Container className="my-5">
        <Alert variant="danger">
          Submission not found or you don't have permission to view it.
        </Alert>
        <Button variant="primary" onClick={() => navigate('/instructor/submissions')}>
          Back to Submissions
        </Button>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <h2 className="mb-4">AI Essay Grading Review</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      <Row>
        <Col md={6}>
          <Card className="mb-4">
            <Card.Header as="h5">Student Submission</Card.Header>
            <Card.Body>
              <Card.Title>{submission.assignmentTitle}</Card.Title>
              <Card.Subtitle className="mb-2 text-muted">
                {submission.studentName} - Submitted on {new Date(submission.submittedAt).toLocaleString()}
              </Card.Subtitle>
              <hr />
              <div className="essay-content mt-3">
                {submission.content}
              </div>
            </Card.Body>
          </Card>
          
          {!aiGrade && (
            <div className="d-grid">
              <Button 
                variant="primary" 
                onClick={handleRequestAiGrading}
                disabled={grading}
              >
                {grading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                    {' '}Generating AI Grade...
                  </>
                ) : 'Generate AI Grade'}
              </Button>
            </div>
          )}
        </Col>
        
        <Col md={6}>
          {aiGrade ? (
            <Card className="mb-4">
              <Card.Header as="h5" className="bg-info text-white">AI Grading Results</Card.Header>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4>Score</h4>
                  <h3 className="badge bg-primary">{aiGrade.score} / {aiGrade.maxScore}</h3>
                </div>
                
                <h5>AI Feedback</h5>
                <div className="ai-feedback mb-4 p-3 bg-light rounded">
                  {aiGrade.feedback}
                </div>
                
                <h5>Rubric Evaluation</h5>
                <div className="rubric-evaluation mb-4">
                  {aiGrade.rubricEvaluation && aiGrade.rubricEvaluation.map((item, index) => (
                    <div key={index} className="mb-2">
                      <strong>{item.criterion}:</strong> {item.score}/{item.maxScore}
                      <p className="small text-muted">{item.comment}</p>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          ) : (
            <Card className="mb-4 text-center p-4">
              <Card.Body>
                <p>No AI grading results yet. Click the "Generate AI Grade" button to analyze this essay.</p>
              </Card.Body>
            </Card>
          )}
          
          <Card>
            <Card.Header as="h5">Instructor Review</Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Final Score</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  max={aiGrade?.maxScore || 100}
                  value={finalScore}
                  onChange={(e) => setFinalScore(Number(e.target.value))}
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Instructor Feedback</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={5}
                  value={instructorFeedback}
                  onChange={(e) => setInstructorFeedback(e.target.value)}
                  placeholder="Add your feedback to the student..."
                />
              </Form.Group>
              
              <div className="d-grid">
                <Button 
                  variant="success" 
                  onClick={handleSaveGrade}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Grade and Feedback'}
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <div className="mt-4">
        <Button variant="secondary" onClick={() => navigate('/instructor/submissions')}>
          Back to Submissions
        </Button>
      </div>
    </Container>
  );
};

export default AiEssayGradingReview;
