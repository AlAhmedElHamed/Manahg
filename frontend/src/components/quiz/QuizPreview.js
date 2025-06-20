import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button, Card, ProgressBar, Alert, Badge } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import './QuizPreview.css';

const QuizPreview = () => {
  const { quizId, courseId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  const [quizData, setQuizData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [showResults, setShowResults] = useState(false);

  // State for preview mode
  const [previewMode, setPreviewMode] = useState('standard'); // 'standard' or 'randomized'
  
  // Initialize answers if not already done
  useEffect(() => {
    if (quizData && quizData.questions) {
      const initialAnswers = {};
      quizData.questions.forEach((question, index) => {
        if (question.questionType === 'multiple_choice') {
          initialAnswers[index] = [];
        } else if (question.questionType === 'matching') {
          initialAnswers[index] = {};
        } else if (question.questionType === 'fill_in_blanks') {
          initialAnswers[index] = {};
        }
      });
      setAnswers(prev => ({
        ...initialAnswers,
        ...prev
      }));
    }
  }, [quizData]);

  // Fetch quiz data
  useEffect(() => {
    const loadQuiz = async () => {
      try {
        setLoading(true);
        
        // Determine which endpoint to use based on preview mode
        let quizResponse;
        if (previewMode === 'randomized') {
          quizResponse = await axios.get(`/api/quizzes/${quizId}/preview-random`);
        } else {
          quizResponse = await axios.get(`/api/quizzes/${quizId}`);
        }
        
        setQuizData(quizResponse.data.quiz || quizResponse.data);
        
        // Initialize timer if needed
        if (quizResponse.data.timeLimit) {
          setTimeRemaining(quizResponse.data.timeLimit * 60); // Convert minutes to seconds
        }
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load quiz data');
        setLoading(false);
      }
    };
    loadQuiz();
  }, [quizId, previewMode]);

  // Handle answer changes
  const handleAnswerChange = useCallback((questionIndex, value, option = null) => {
    setAnswers(prev => {
      const newAnswers = { ...prev };
      if (option !== null) {
        // For multiple choice questions
        if (Array.isArray(newAnswers[questionIndex])) {
          if (value) {
            if (!newAnswers[questionIndex].includes(option)) {
              newAnswers[questionIndex] = [...newAnswers[questionIndex], option];
            }
          } else {
            newAnswers[questionIndex] = newAnswers[questionIndex].filter(opt => opt !== option);
          }
        } else {
          // For matching questions
          newAnswers[questionIndex] = { ...newAnswers[questionIndex], [option]: value };
        }
      } else {
        // For single answer questions
        newAnswers[questionIndex] = value;
      }
      return newAnswers;
    });
  }, []);

  // Timer effect for time-limited quizzes
  useEffect(() => {
    if (!timeRemaining || quizCompleted) return;
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setQuizCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeRemaining, quizCompleted]);

  // Navigation between questions
  const handleNextQuestion = () => {
    if (quizData && currentQuestion < quizData.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  // Submit quiz and calculate score
  const handleSubmitQuiz = useCallback(() => {
    setQuizCompleted(true);
    setShowResults(true);
    if (!quizData) return;
    let totalPoints = 0;
    let earnedPoints = 0;
    quizData.questions.forEach((question, index) => {
      const userAnswer = answers[index];
      totalPoints += question.points || 1;
      
      if (!userAnswer) return; // No answer provided
      
      switch (question.questionType) {
        case 'multiple_choice':
          // Check if all correct options are selected and no incorrect ones
          const correctOptions = question.options
            .filter(opt => opt.isCorrect)
            .map(opt => opt._id);
          
          const userOptions = Array.isArray(userAnswer) ? userAnswer : [];
          
          // All correct options must be selected and no incorrect ones
          if (
            correctOptions.every(opt => userOptions.includes(opt)) &&
            userOptions.every(opt => correctOptions.includes(opt))
          ) {
            earnedPoints += question.points || 1;
          }
          break;
          
        case 'single_choice':
        case 'true_false':
          // Check if the selected option is correct
          const correctOption = question.options.find(opt => opt.isCorrect);
          if (correctOption && userAnswer === correctOption._id) {
            earnedPoints += question.points || 1;
          }
          break;
          
        case 'short_answer':
          // Check if the answer matches any of the correct answers (case insensitive)
          const correctAnswers = question.correctAnswers || [];
          if (
            correctAnswers.some(
              ans => ans.toLowerCase() === userAnswer.toLowerCase()
            )
          ) {
            earnedPoints += question.points || 1;
          }
          break;
          
        case 'matching':
          // Check if all pairs are correctly matched
          let allCorrect = true;
          for (const pair of question.matchingPairs) {
            if (userAnswer[pair._id] !== pair._id) {
              allCorrect = false;
              break;
            }
          }
          if (allCorrect) {
            earnedPoints += question.points || 1;
          }
          break;
          
        case 'fill_in_blanks':
          // Check if all blanks are filled correctly
          let allBlanksCorrect = true;
          for (const blank of question.blanks) {
            const userBlankAnswer = userAnswer[blank.position];
            if (
              !userBlankAnswer ||
              !blank.acceptableAnswers.some(
                ans => ans.toLowerCase() === userBlankAnswer.toLowerCase()
              )
            ) {
              allBlanksCorrect = false;
              break;
            }
          }
          if (allBlanksCorrect) {
            earnedPoints += question.points || 1;
          }
          break;
          
        default:
          // For essay questions, no auto-grading
          break;
      }
    });
    
    const scorePercentage = Math.round((earnedPoints / totalPoints) * 100);
    setScore({
      earned: earnedPoints,
      total: totalPoints,
      percentage: scorePercentage,
      passed: scorePercentage >= (quizData.passingScore || 70)
    });
  }, [quizData, answers]);

  // Format time (seconds) to MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="quiz-preview loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-preview error">
        <Alert variant="danger">{error}</Alert>
        <Button 
          variant="primary" 
          onClick={() => navigate(`/courses/${courseId}/quizzes/${quizId}/edit`)}
        >
          Back to Editor
        </Button>
      </div>
    );
  }

  if (!quizData || !quizData.questions || quizData.questions.length === 0) {
    return (
      <div className="quiz-preview empty">
        <Alert variant="warning">
          This quiz has no questions yet. Add some questions before previewing.
        </Alert>
        <Button 
          variant="primary" 
          onClick={() => navigate(`/courses/${courseId}/quizzes/${quizId}/edit`)}
        >
          Back to Editor
        </Button>
      </div>
    );
  }

  // Show results if quiz is completed
  if (quizCompleted && showResults) {
    return (
      <div className="quiz-preview-results">
        <div className="quiz-preview-header">
          <h1>{quizData.title} - Results</h1>
          <div className="header-actions">
            <Button 
              variant="outline-secondary"
              onClick={() => navigate(`/courses/${courseId}/quizzes/${quizId}/edit`)}
            >
              <i className="fas fa-arrow-left"></i> {t('Back to Editor')}
            </Button>
          </div>
        </div>
        
        <Card className="results-card">
          <Card.Header>
            <h2>Quiz Results</h2>
          </Card.Header>
          <Card.Body>
            <div className="score-summary">
              <div className="score-percentage">
                <span className="percentage-value">{score.percentage}%</span>
                <Badge bg={score.passed ? 'success' : 'danger'}>
                  {score.passed ? 'PASSED' : 'FAILED'}
                </Badge>
              </div>
              
              <div className="score-details">
                <p>You scored {score.earned} out of {score.total} points</p>
                <p>Passing score: {quizData.passingScore || 70}%</p>
              </div>
            </div>
            
            <ProgressBar 
              now={score.percentage} 
              variant={score.passed ? 'success' : 'danger'} 
              className="score-progress"
            />
            
            <div className="results-actions">
              <Button 
                variant="primary"
                onClick={() => {
                  setCurrentQuestion(0);
                  setAnswers({});
                  setQuizCompleted(false);
                  setScore(null);
                  setShowResults(false);
                }}
              >
                Try Again
              </Button>
              
              <Button 
                variant="outline-secondary"
                onClick={() => navigate(`/courses/${courseId}/quizzes/${quizId}/edit`)}
              >
                Back to Editor
              </Button>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  // Get current question
  const question = quizData.questions[currentQuestion];

  return (
    <div className="quiz-preview-container">
      <div className="quiz-preview-header">
        <h1>{quizData?.title || 'Quiz Preview'}</h1>
        <div className="header-actions">
          <Button 
            variant="outline-secondary"
            onClick={() => navigate(`/courses/${courseId}/quizzes/${quizId}/edit`)}
            className="me-2"
          >
            <i className="fas fa-arrow-left"></i> {t('Back to Editor')}
          </Button>
          
          <div className="preview-mode-toggle">
            <div className="form-check form-switch d-inline-block me-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="randomizedPreview"
                checked={previewMode === 'randomized'}
                onChange={() => {
                  // Reset the preview when changing modes
                  setCurrentQuestion(0);
                  setAnswers({});
                  setQuizCompleted(false);
                  setScore(null);
                  setShowResults(false);
                  setPreviewMode(prev => prev === 'standard' ? 'randomized' : 'standard');
                }}
              />
              <label className="form-check-label" htmlFor="randomizedPreview">
                {t('Randomized Preview')}
              </label>
            </div>
            <Badge bg={previewMode === 'randomized' ? 'info' : 'secondary'} className="ms-1">
              {previewMode === 'randomized' ? t('Question Banks') : t('Standard')}
            </Badge>
          </div>
        </div>
      </div>
      
      {quizData.useQuestionBanks && (
        <Alert variant="info" className="mb-3">
          <i className="fas fa-info-circle me-2"></i>
          This quiz uses question banks. Toggle "Randomized Preview" to see how it will appear to students.
          {previewMode === 'randomized' && (
            <div className="mt-2">
              <strong>Currently showing:</strong> Random selection of questions from configured question banks.
            </div>
          )}
        </Alert>
      )}
      
      <Card className="quiz-card">
        <Card.Header>
          <div className="quiz-meta">
            <div className="question-progress">
              Question {currentQuestion + 1} of {quizData.questions.length}
            </div>
            
            {timeRemaining !== null && (
              <div className="time-remaining">
                <i className="fas fa-clock me-1"></i> {formatTime(timeRemaining)}
              </div>
            )}
          </div>
        </Card.Header>
        
        <Card.Body>
          <div className="question-container">
            <div className="question-header">
              <Badge bg="primary" className="question-type-badge">
                {question.questionType.replace('_', ' ')}
              </Badge>
              
              <Badge bg="secondary" className="question-points-badge">
                {question.points || 1} {(question.points || 1) === 1 ? 'point' : 'points'}
              </Badge>
            </div>
            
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
                        checked={answers[currentQuestion]?.includes(option._id)}
                        onChange={(e) => handleAnswerChange(
                          currentQuestion, 
                          e.target.checked, 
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
                        checked={answers[currentQuestion] === option._id}
                        onChange={() => handleAnswerChange(currentQuestion, option._id)}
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
                    value={answers[currentQuestion] || ''}
                    onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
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
                    value={answers[currentQuestion] || ''}
                    onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
                  ></textarea>
                </div>
              )}
            </div>
          </div>
        </Card.Body>
        
        <Card.Footer>
          <div className="quiz-navigation">
            <Button 
              variant="secondary"
              onClick={handlePrevQuestion}
              disabled={currentQuestion === 0}
            >
              <i className="fas fa-arrow-left"></i> Previous
            </Button>
            
            {currentQuestion < quizData.questions.length - 1 ? (
              <Button 
                variant="primary"
                onClick={handleNextQuestion}
              >
                Next <i className="fas fa-arrow-right"></i>
              </Button>
            ) : (
              <Button 
                variant="success"
                onClick={handleSubmitQuiz}
              >
                Submit Quiz
              </Button>
            )}
          </div>
        </Card.Footer>
      </Card>
    </div>
  );
};

export default QuizPreview;

