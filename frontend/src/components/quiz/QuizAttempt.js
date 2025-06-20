import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Container, Row, Col, Card, Button, Badge, 
  ProgressBar, Alert, Modal, Spinner
} from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import QuizTimer from './QuizTimer';
import ProctoringClient from './ProctoringClient';
import './QuizAttempt.css';

/**
 * Quiz Attempt Component
 * 
 * Handles the quiz taking experience for students, including timed assessments
 * with auto-submission when time expires.
 */
const QuizAttempt = () => {
  const { quizId, courseId, attemptId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  
  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [score, setScore] = useState(null);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showTimeExpiredModal, setShowTimeExpiredModal] = useState(false);
  
  // Proctoring states
  const [proctoringEnabled, setProctoringEnabled] = useState(false);
  const [proctoringReady, setProctoringReady] = useState(false);
  const [proctoringError, setProctoringError] = useState('');
  
  // Load quiz and attempt data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // If we have an attemptId, load the existing attempt
        if (attemptId) {
          const attemptResponse = await axios.get(`/api/quiz-attempts/${attemptId}`);
          setAttempt(attemptResponse.data);
          
          // If attempt is already completed, load the results
          if (attemptResponse.data.status !== 'in_progress') {
            setCompleted(true);
            setScore({
              earned: attemptResponse.data.earnedPoints,
              total: attemptResponse.data.totalPoints,
              percentage: attemptResponse.data.score,
              passed: attemptResponse.data.score >= (attemptResponse.data.quiz?.passingScore || 70)
            });
          }
          
          // Load the quiz data
          setQuiz(attemptResponse.data.quiz);
          
          // Check if proctoring is enabled for this quiz
          if (attemptResponse.data.quiz?.proctoring?.enabled) {
            setProctoringEnabled(true);
          }
          
          // Initialize answers from saved attempt
          if (attemptResponse.data.answers) {
            const initialAnswers = {};
            attemptResponse.data.answers.forEach(answer => {
              initialAnswers[answer.questionId] = {
                type: answer.questionType,
                selectedOptions: answer.selectedOptions || [],
                textAnswer: answer.textAnswer || '',
                matchingAnswers: answer.matchingAnswers || [],
                blankAnswers: answer.blankAnswers || [],
                drawingData: answer.drawingData || null,
                hotspotData: answer.hotspotData || null,
                dragDropData: answer.dragDropData || null
              };
            });
            setAnswers(initialAnswers);
          }
        } else {
          // Start a new attempt
          const quizResponse = await axios.get(`/api/quizzes/${quizId}`);
          setQuiz(quizResponse.data);
          
          // Check if proctoring is enabled for this quiz
          if (quizResponse.data?.proctoring?.enabled) {
            setProctoringEnabled(true);
          }
          
          // Create a new attempt
          const newAttemptResponse = await axios.post(`/api/quizzes/${quizId}/attempts`);
          setAttempt(newAttemptResponse.data);
          
          // Initialize empty answers
          const initialAnswers = {};
          quizResponse.data.questions.forEach(question => {
            initialAnswers[question._id] = {
              type: question.questionType,
              selectedOptions: question.questionType === 'multiple_choice' ? [] : null,
              textAnswer: '',
              matchingAnswers: [],
              blankAnswers: [],
              drawingData: null,
              hotspotData: null,
              dragDropData: null
            };
          });
          setAnswers(initialAnswers);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading quiz attempt:', err);
        setError(err.response?.data?.message || 'Failed to load quiz');
        setLoading(false);
      }
    };
    
    loadData();
  }, [quizId, courseId, attemptId]);
  
  // Handle answer changes
  const handleAnswerChange = useCallback((questionId, type, value) => {
    setAnswers(prev => {
      const updatedAnswers = { ...prev };
      
      if (!updatedAnswers[questionId]) {
        updatedAnswers[questionId] = {
          type,
          selectedOptions: type === 'multiple_choice' ? [] : null,
          textAnswer: '',
          matchingAnswers: [],
          blankAnswers: [],
          drawingData: null,
          hotspotData: null,
          dragDropData: null
        };
      }
      
      switch (type) {
        case 'multiple_choice':
          // Toggle option in array
          if (updatedAnswers[questionId].selectedOptions.includes(value)) {
            updatedAnswers[questionId].selectedOptions = updatedAnswers[questionId].selectedOptions.filter(
              opt => opt !== value
            );
          } else {
            updatedAnswers[questionId].selectedOptions = [
              ...updatedAnswers[questionId].selectedOptions,
              value
            ];
          }
          break;
          
        case 'single_choice':
        case 'true_false':
          // Set single option
          updatedAnswers[questionId].selectedOptions = [value];
          break;
          
        case 'short_answer':
        case 'essay':
          // Set text answer
          updatedAnswers[questionId].textAnswer = value;
          break;
          
        case 'matching':
          // Update matching pair
          updatedAnswers[questionId].matchingAnswers = value;
          break;
          
        case 'fill_in_blanks':
          // Update blank answers
          updatedAnswers[questionId].blankAnswers = value;
          break;
          
        case 'drag_and_drop':
          // Update drag and drop data
          updatedAnswers[questionId].dragDropData = value;
          break;
          
        case 'hotspot':
          // Update hotspot data
          updatedAnswers[questionId].hotspotData = value;
          break;
          
        case 'drawing':
          // Update drawing data
          updatedAnswers[questionId].drawingData = value;
          break;
          
        default:
          break;
      }
      
      return updatedAnswers;
    });
    
    // Save answer to server
    saveAnswer(questionId);
  }, []);
  
  // Save answer to server
  const saveAnswer = useCallback(async (questionId) => {
    if (!attempt || !questionId || !answers[questionId]) return;
    
    try {
      const answer = answers[questionId];
      
      await axios.post(`/api/quiz-attempts/${attempt._id}/answers`, {
        questionId,
        questionType: answer.type,
        selectedOptions: answer.selectedOptions,
        textAnswer: answer.textAnswer,
        matchingAnswers: answer.matchingAnswers,
        blankAnswers: answer.blankAnswers,
        drawingData: answer.drawingData,
        hotspotData: answer.hotspotData,
        dragDropData: answer.dragDropData
      });
    } catch (err) {
      console.error('Error saving answer:', err);
      // Don't show error to user for background saves
    }
  }, [attempt, answers]);
  
  // Navigation between questions
  const handleNextQuestion = () => {
    if (quiz && currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };
  
  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };
  
  // Submit quiz
  const handleSubmitQuiz = async () => {
    if (!attempt) return;
    
    try {
      setSubmitting(true);
      
      const response = await axios.post(`/api/quiz-attempts/${attempt._id}/submit`);
      
      setCompleted(true);
      setScore({
        earned: response.data.earnedPoints,
        total: response.data.totalPoints,
        percentage: response.data.score,
        passed: response.data.score >= (response.data.quiz?.passingScore || 70)
      });
      
      setShowConfirmSubmit(false);
      setSubmitting(false);
    } catch (err) {
      console.error('Error submitting quiz:', err);
      setError(err.response?.data?.message || 'Failed to submit quiz');
      setSubmitting(false);
    }
  };
  
  // Handle time expired
  const handleTimeExpired = useCallback(async () => {
    if (!attempt) return;
    
    try {
      const response = await axios.post(`/api/quiz-attempts/${attempt._id}/auto-submit`);
      
      setCompleted(true);
      setScore({
        earned: response.data.earnedPoints,
        total: response.data.totalPoints,
        percentage: response.data.score,
        passed: response.data.score >= (response.data.quiz?.passingScore || 70)
      });
      
      setShowTimeExpiredModal(true);
    } catch (err) {
      console.error('Error auto-submitting quiz:', err);
      setError(err.response?.data?.message || 'Failed to auto-submit quiz');
    }
  }, [attempt]);
  
  if (loading) {
    return (
      <Container className="quiz-attempt-container">
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-3">Loading quiz...</p>
        </div>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="quiz-attempt-container">
        <Alert variant="danger">{error}</Alert>
        <Button 
          variant="primary" 
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </Button>
      </Container>
    );
  }
  
  if (!quiz || !attempt) {
    return (
      <Container className="quiz-attempt-container">
        <Alert variant="warning">
          Could not load quiz. Please try again later.
        </Alert>
        <Button 
          variant="primary" 
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </Button>
      </Container>
    );
  }
  
  // Show results if quiz is completed
  if (completed && score) {
    return (
      <Container className="quiz-attempt-container">
        <Card className="quiz-results-card">
          <Card.Header>
            <h2>{quiz.title} - Results</h2>
          </Card.Header>
          <Card.Body>
            <div className="score-summary">
              <div className="score-percentage">
                <div className={`score-circle ${score.passed ? 'passed' : 'failed'}`}>
                  <span className="score-value">{Math.round(score.percentage)}%</span>
                </div>
                <div className="score-label">
                  {score.passed ? 'Passed' : 'Failed'}
                </div>
              </div>
              
              <div className="score-details">
                <p>You scored {score.earned} out of {score.total} points.</p>
                <p>Passing score: {quiz.passingScore || 70}%</p>
                
                {score.passed && quiz.certificate && quiz.certificate.enabled && (
                  <div className="certificate-info">
                    <p>Congratulations! You have earned a certificate for this quiz.</p>
                    <Button 
                      variant="primary"
                      onClick={() => navigate(`/certificates/${attempt._id}`)}
                    >
                      <i className="fas fa-certificate"></i> View Certificate
                    </Button>
                  </div>
                )}
              </div>
            </div>
            
            <div className="results-actions">
              <Button 
                variant="primary"
                onClick={() => navigate(`/courses/${courseId}`)}
              >
                Back to Course
              </Button>
              
              {quiz.allowRetake && (!quiz.maxAttempts || attempt.attemptNumber < quiz.maxAttempts) && (
                <Button 
                  variant="outline-primary"
                  onClick={() => navigate(`/courses/${courseId}/quizzes/${quizId}/attempt`)}
                >
                  Retake Quiz
                </Button>
              )}
            </div>
          </Card.Body>
        </Card>
      </Container>
    );
  }
  
  // Get current question
  const question = quiz.questions[currentQuestion];
  
  return (
    <Container className="quiz-attempt-container">
      {/* Quiz Header */}
      <div className="quiz-attempt-header">
        <h1>{quiz.title}</h1>
        <Button 
          variant="outline-secondary"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          <i className="fas fa-times"></i> Exit Quiz
        </Button>
      </div>
      
      {/* Proctoring Client */}
      {proctoringEnabled && !completed && (
        <Card className="mb-4">
          <Card.Header>
            <h4>Proctoring Required</h4>
          </Card.Header>
          <Card.Body>
            {proctoringError ? (
              <Alert variant="danger">
                <h5>Proctoring Error</h5>
                <p>{proctoringError}</p>
                <Button 
                  variant="primary" 
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </Button>
              </Alert>
            ) : !proctoringReady ? (
              <div>
                <Alert variant="info">
                  <p>This quiz requires proctoring. You must complete the proctoring setup before you can access the quiz content.</p>
                </Alert>
                <ProctoringClient
                  quizId={quizId}
                  attemptId={attempt._id}
                  settings={quiz.proctoring}
                  onProctoringReady={() => setProctoringReady(true)}
                  onProctoringError={(error) => setProctoringError(error)}
                />
              </div>
            ) : (
              <Alert variant="success">
                <p><i className="fas fa-check-circle"></i> Proctoring is active. You may now proceed with the quiz.</p>
                <p className="mb-0"><small>Please do not close this window or switch to other applications during the quiz.</small></p>
              </Alert>
            )}
          </Card.Body>
        </Card>
      )}
      
      {/* Hide quiz content if proctoring is required but not ready */}
      {(!proctoringEnabled || (proctoringEnabled && proctoringReady)) && (
        <>
          {/* Timer for timed quizzes */}
          {quiz.timeLimit > 0 && (
            <QuizTimer 
              timeLimit={quiz.timeLimit} 
              attemptId={attempt._id}
              onTimeExpired={handleTimeExpired}
              isCompleted={completed}
            />
          )}
          
          {/* Quiz Progress */}
          <div className="quiz-progress">
            <div className="progress-text">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </div>
            <ProgressBar 
              now={(currentQuestion + 1) / quiz.questions.length * 100} 
              variant="primary" 
              className="progress-bar"
            />
          </div>
          
          {/* Question Card */}
          <Card className="question-card">
            <Card.Header>
              <div className="question-header">
                <Badge bg="primary" className="question-type-badge">
                  {question.questionType.replace('_', ' ')}
                </Badge>
                
                <Badge bg="secondary" className="question-points-badge">
                  {question.points || 1} {(question.points || 1) === 1 ? 'point' : 'points'}
                </Badge>
              </div>
            </Card.Header>
            
            <Card.Body>
              <div className="question-text" dangerouslySetInnerHTML={{ __html: question.questionText }}></div>
              
              {question.questionMedia && (
                <div className="question-media">
                  {question.questionMedia.endsWith('.jpg') || 
                   question.questionMedia.endsWith('.jpeg') || 
                   question.questionMedia.endsWith('.png') || 
                   question.questionMedia.endsWith('.gif') ? (
                    <img src={question.questionMedia} alt="Question media" />
                  ) : question.questionMedia.endsWith('.mp4') || 
                      question.questionMedia.endsWith('.webm') ? (
                    <video controls>
                      <source src={question.questionMedia} />
                      Your browser does not support the video tag.
                    </video>
                  ) : (
                    <a href={question.questionMedia} target="_blank" rel="noopener noreferrer">
                      View attached media
                    </a>
                  )}
                </div>
              )}
              
              <div className="answer-container">
                {/* Multiple Choice */}
                {question.questionType === 'multiple_choice' && (
                  <div className="multiple-choice-answers">
                    {question.options.map((option, optIndex) => (
                      <div key={option._id || optIndex} className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`option-${currentQuestion}-${optIndex}`}
                          checked={answers[question._id]?.selectedOptions?.includes(option._id)}
                          onChange={() => handleAnswerChange(
                            question._id, 
                            'multiple_choice', 
                            option._id
                          )}
                        />
                        <label 
                          className="form-check-label" 
                          htmlFor={`option-${currentQuestion}-${optIndex}`}
                          dangerouslySetInnerHTML={{ __html: option.optionText }}
                        ></label>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Single Choice */}
                {(question.questionType === 'single_choice' || question.questionType === 'true_false') && (
                  <div className="single-choice-answers">
                    {question.options.map((option, optIndex) => (
                      <div key={option._id || optIndex} className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          name={`question-${currentQuestion}`}
                          id={`option-${currentQuestion}-${optIndex}`}
                          checked={answers[question._id]?.selectedOptions?.[0] === option._id}
                          onChange={() => handleAnswerChange(
                            question._id, 
                            question.questionType, 
                            option._id
                          )}
                        />
                        <label 
                          className="form-check-label" 
                          htmlFor={`option-${currentQuestion}-${optIndex}`}
                          dangerouslySetInnerHTML={{ __html: option.optionText }}
                        ></label>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Short Answer */}
                {question.questionType === 'short_answer' && (
                  <div className="short-answer">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Your answer"
                      value={answers[question._id]?.textAnswer || ''}
                      onChange={(e) => handleAnswerChange(
                        question._id, 
                        'short_answer', 
                        e.target.value
                      )}
                    />
                  </div>
                )}
                
                {/* Essay */}
                {question.questionType === 'essay' && (
                  <div className="essay-answer">
                    <textarea
                      className="form-control"
                      placeholder="Your answer"
                      rows={6}
                      value={answers[question._id]?.textAnswer || ''}
                      onChange={(e) => handleAnswerChange(
                        question._id, 
                        'essay', 
                        e.target.value
                      )}
                    ></textarea>
                  </div>
                )}
                
                {/* Other question types would be implemented here */}
              </div>
            </Card.Body>
            
            <Card.Footer>
              <div className="question-navigation">
                <Button 
                  variant="secondary"
                  onClick={handlePrevQuestion}
                  disabled={currentQuestion === 0}
                >
                  <i className="fas fa-arrow-left"></i> Previous
                </Button>
                
                {currentQuestion < quiz.questions.length - 1 ? (
                  <Button 
                    variant="primary"
                    onClick={handleNextQuestion}
                  >
                    Next <i className="fas fa-arrow-right"></i>
                  </Button>
                ) : (
                  <Button 
                    variant="success"
                    onClick={() => setShowConfirmSubmit(true)}
                  >
                    Submit Quiz
                  </Button>
                )}
              </div>
            </Card.Footer>
          </Card>
        </>
      )}
      
      {/* Confirm Submit Modal */}
      <Modal show={showConfirmSubmit} onHide={() => setShowConfirmSubmit(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Submit Quiz</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to submit this quiz? You will not be able to change your answers after submission.</p>
          
          {/* Show unanswered questions warning */}
          {quiz.questions.some(q => !answers[q._id] || 
            (q.questionType === 'multiple_choice' && answers[q._id].selectedOptions.length === 0) ||
            (q.questionType === 'single_choice' && (!answers[q._id].selectedOptions || answers[q._id].selectedOptions.length === 0)) ||
            ((q.questionType === 'short_answer' || q.questionType === 'essay') && (!answers[q._id].textAnswer || answers[q._id].textAnswer.trim() === ''))
          ) && (
            <Alert variant="warning">
              <i className="fas fa-exclamation-triangle me-2"></i>
              You have unanswered questions. Are you sure you want to submit?
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmSubmit(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubmitQuiz}
            disabled={submitting}
          >
            {submitting ? (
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
              'Submit Quiz'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Time Expired Modal */}
      <Modal show={showTimeExpiredModal} backdrop="static" keyboard={false}>
        <Modal.Header>
          <Modal.Title>Time Expired</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info">
            <i className="fas fa-clock me-2"></i>
            The time limit for this quiz has expired. Your answers have been automatically submitted.
          </Alert>
          <p>Click "View Results" to see your score.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="primary" 
            onClick={() => {
              setShowTimeExpiredModal(false);
              // The completed state will already show the results
            }}
          >
            View Results
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default QuizAttempt;

