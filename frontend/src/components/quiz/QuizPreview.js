import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button, Card, ProgressBar, Alert, Badge } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import './QuizPreview.css';

const QuizPreview = () => {
  const { quizId, courseId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [quizData, setQuizData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [showResults, setShowResults] = useState(false);

  // Fetch quiz data
  useEffect(() => {
    const loadQuiz = async () => {
      try {
        setLoading(true);
        const quizResponse = await axios.get(`/api/quizzes/${quizId}`);
        setQuizData(quizResponse.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load quiz data');
        setLoading(false);
      }
    };
    loadQuiz();
  }, [quizId]);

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
      if (question.questionType === 'multiple_choice') {
        const correctOptions = question.options.filter(opt => opt.isCorrect).map(opt => opt.id);
        const userSelected = userAnswer || [];
        const allCorrectSelected = correctOptions.every(opt => userSelected.includes(opt));
        const noIncorrectSelected = userSelected.every(opt => correctOptions.includes(opt));
        
        if (allCorrectSelected && noIncorrectSelected) {
          earnedPoints += question.points;
        }
      } else if (question.questionType === 'single_choice' || question.questionType === 'true_false') {
        // Check if the selected option is correct
        const correctOption = question.options.find(option => option.isCorrect);
        
        if (correctOption && userAnswer === correctOption._id) {
          earnedPoints += question.points;
        }
      } else if (question.questionType === 'short_answer') {
        // Case-insensitive match for short answer
        if (userAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase()) {
          earnedPoints += question.points;
        }
      } else if (question.questionType === 'fill_in_blanks') {
        // Check each blank
        let allCorrect = true;
        
        question.blanks.forEach(blank => {
          const userBlankAnswer = userAnswer[blank.position];
          
          if (!userBlankAnswer || userBlankAnswer.trim().toLowerCase() !== blank.answer.trim().toLowerCase()) {
            allCorrect = false;
          }
        });
        
        if (allCorrect) {
          earnedPoints += question.points;
        }
      } else if (question.questionType === 'matching') {
        // Check all pairs
        let allCorrect = true;
        
        question.matchingPairs.forEach(pair => {
          if (!userAnswer[pair._id] || userAnswer[pair._id] !== pair._id) {
            allCorrect = false;
          }
        });
        
        if (allCorrect) {
          earnedPoints += question.points;
        }
      }
      // Essay questions would need manual grading
    });
    
    const percentage = Math.round((earnedPoints / totalPoints) * 100);
    const passed = percentage >= (quizData.passingScore || 70);
    
    setScore({
      earned: earnedPoints,
      total: totalPoints,
      percentage,
      passed
    });
    
    setQuizCompleted(true);
    setShowResults(true);
  }, [quizData, answers]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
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
      <div className="quiz-preview">
        <div className="error-container">
          <div className="alert alert-danger">{error}</div>
          <button 
            className="btn btn-primary"
            onClick={() => navigate(`/courses/${courseId}/quizzes`)}
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  if (!quizData) {
    return (
      <div className="quiz-preview">
        <div className="error-container">
          <div className="alert alert-danger">Quiz not found</div>
          <button 
            className="btn btn-primary"
            onClick={() => navigate(`/courses/${courseId}/quizzes`)}
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  // Show results screen if quiz is completed
  if (showResults) {
    return (
      <div className="quiz-preview">
        <div className="quiz-results">
          <div className="results-header">
            <h2>Quiz Results</h2>
            <div className="quiz-title">{quizData?.title}</div>
          </div>
          
          <div className="results-content">
            <div className="score-summary">
              <div className="score-circle">
                <div className="score-percentage">{score.percentage}%</div>
                <div className="score-label">Score</div>
              </div>
              
              <div className="score-details">
                <div className="score-item">
                  <span className="score-label">Points:</span>
                  <span className="score-value">{score.earned} / {score.total}</span>
                </div>
                <div className="score-item">
                  <span className="score-label">Status:</span>
                  <span className={`score-value ${score.passed ? 'passed' : 'failed'}`}>
                    {score.passed ? 'Passed' : 'Failed'}
                  </span>
                </div>
                <div className="score-item">
                  <span className="score-label">Passing Score:</span>
                  <span className="score-value">{quizData?.passingScore}%</span>
                </div>
              </div>
            </div>
            
            {quizData?.certificate && quizData?.certificate.enabled && score.passed && (
              <div className="certificate-info">
                <i className="fas fa-certificate"></i>
                <p>You have earned a certificate for this quiz!</p>
              </div>
            )}
            
            <div className="results-actions">
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setCurrentQuestion(0);
                  setShowResults(false);
                }}
              >
                Review Answers
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => navigate(`/courses/${courseId}/quizzes`)}
              >
                Back to Quizzes
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Get current question
  const question = quizData?.questions?.[currentQuestion];

  return (
    <div className="quiz-preview">
      <div className="quiz-header">
        <div className="quiz-info">
          <h1>{quizData?.title}</h1>
          {quizData?.description && <p className="quiz-description">{quizData?.description}</p>}
        </div>
        
        <div className="quiz-meta">
          {timeRemaining !== null && (
            <div className="time-remaining">
              <i className="fas fa-clock"></i> {formatTime(timeRemaining)}
            </div>
          )}
          
          <div className="question-progress">
            {t('quiz.questionProgress', { current: currentQuestion + 1, total: quizData?.questions?.length })}
          </div>
        </div>
      </div>
      
      <div className="quiz-content">
        <div className="question-container">
          <div className="question-header">
            <div className="question-number">{t('quiz.questionNumber', { number: currentQuestion + 1 })}</div>
            <div className="question-points">{question.points} {question.points === 1 ? t('quiz.point') : t('quiz.points')}</div>
          </div>
          
          <div className="question-text">{question.questionText}</div>
          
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
                {question.options.map((option) => (
                  <div key={option._id} className="answer-option">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={answers[currentQuestion].includes(option._id)}
                        onChange={() => handleAnswerChange(currentQuestion, null, option._id)}
                      />
                      <span className="checkbox-text">{option.optionText}</span>
                    </label>
                  </div>
                ))}
              </div>
            )}
            
            {/* Single Choice */}
            {(question.questionType === 'single_choice' || question.questionType === 'true_false') && (
              <div className="single-choice-answers">
                {question.options.map((option) => (
                  <div key={option._id} className="answer-option">
                    <label className="radio-label">
                      <input
                        type="radio"
                        name={`question-${currentQuestion}`}
                        checked={answers[currentQuestion] === option._id}
                        onChange={() => handleAnswerChange(currentQuestion, option._id)}
                      />
                      <span className="radio-text">{option.optionText}</span>
                    </label>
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
                  value={answers[currentQuestion]}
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
                  value={answers[currentQuestion]}
                  onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
                />
              </div>
            )}
            
            {/* Matching */}
            {question.questionType === 'matching' && (
              <div className="matching-answers">
                <div className="matching-instructions">
                  Match items from the left column with items in the right column
                </div>
                
                <div className="matching-pairs">
                  {question.matchingPairs.map((pair) => (
                    <div key={pair._id} className="matching-pair">
                      <div className="matching-left">{pair.left}</div>
                      <div className="matching-connector">
                        <i className="fas fa-arrow-right"></i>
                      </div>
                      <div className="matching-right">
                        <select
                          className="form-control"
                          value={answers[currentQuestion][pair._id] || ''}
                          onChange={(e) => handleAnswerChange(
                            currentQuestion, 
                            { [pair._id]: e.target.value }, [handleAnswerChange])}
                        >
                          <option value="">Select a match</option>
                          {question.matchingPairs.map((rightPair) => (
                            <option key={rightPair._id} value={rightPair._id}>
                              {rightPair.right}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Fill in the Blanks */}
            {question.questionType === 'fill_in_blanks' && (
              <div className="fill-blanks-answers">
                <div className="fill-blanks-instructions">
                  Fill in the blanks with the correct answers
                </div>
                
                <div className="fill-blanks-items">
                  {question.blanks.map((blank) => (
                    <div key={blank.position} className="blank-item">
                      <div className="blank-label">Blank #{blank.position}</div>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Your answer"
                        value={answers[currentQuestion][blank.position] || ''}
                        onChange={(e) => handleAnswerChange(
                          currentQuestion, 
                          { [blank.position]: e.target.value }
                        )}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="quiz-navigation">
        <button 
          className="btn btn-secondary"
          onClick={handlePrevQuestion}
          disabled={currentQuestion === 0}
        >
          <i className="fas fa-arrow-left"></i> Previous
        </button>
        
        {currentQuestion < quizData?.questions?.length - 1 ? (
          <button 
            className="btn btn-primary"
            onClick={handleNextQuestion}
          >
            Next <i className="fas fa-arrow-right"></i>
          </button>
        ) : (
          <button 
            className="btn btn-success"
            onClick={handleSubmitQuiz}
          >
            Submit Quiz
          </button>
        )}
      </div>
      
      <div className="quiz-preview-footer">
        <button 
          className="btn btn-outline-secondary"
          onClick={() => navigate(`/courses/${courseId}/quizzes/${quizId}/edit`)}
        >
          <i className="fas fa-edit"></i> Back to Editor
        </button>
      </div>
    </div>
  );
};

export default QuizPreview;
