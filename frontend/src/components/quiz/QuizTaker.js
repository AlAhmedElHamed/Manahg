import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { 
  DragAndDropQuestion,
  HotspotQuestion,
  DrawingQuestion 
} from './advanced';
import './QuizTaker.css';
 


const QuizTaker = () => {
  const { courseId, quizId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedAnswers, setSavedAnswers] = useState({});
  const [savingStatus, setSavingStatus] = useState('');

  // Fetch quiz data and start an attempt
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch quiz details
        const quizResponse = await axios.get(`/api/quizzes/${quizId}`);
        const quizData = quizResponse.data;
        
        setQuiz(quizData);
        
        // Start a new quiz attempt
        const attemptResponse = await axios.post(`/api/quiz-attempts/start`, {
          quizId: quizId
        });
        
        const attemptData = attemptResponse.data;
        setAttempt(attemptData);
        
        // Initialize time remaining if there's a time limit
        if (quizData.timeLimit) {
          // If there's a time limit and the attempt has a startTime
          if (attemptData.startTime) {
            const startTime = new Date(attemptData.startTime);
            const currentTime = new Date();
            const elapsedSeconds = Math.floor((currentTime - startTime) / 1000);
            const totalSeconds = quizData.timeLimit * 60;
            const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
            
            setTimeRemaining(remainingSeconds);
          } else {
            setTimeRemaining(quizData.timeLimit * 60); // Convert minutes to seconds
          }
        }
        
        // Initialize answers object
        let initialAnswers = {};
        
        // If there are saved answers in the attempt, use those
        if (attemptData.answers && Object.keys(attemptData.answers).length > 0) {
          initialAnswers = { ...attemptData.answers };
          setSavedAnswers({ ...attemptData.answers });
        } else {
          // Otherwise initialize empty answers
          quizData.questions.forEach((question, index) => {
            if (question.questionType === 'multiple_choice') {
              initialAnswers[index] = [];
            } else if (question.questionType === 'matching') {
              initialAnswers[index] = {};
            } else if (question.questionType === 'fill_in_blanks') {
              const blankAnswers = {};
              question.blanks.forEach(blank => {
                blankAnswers[blank.position] = '';
              });
              initialAnswers[index] = blankAnswers;
            } else {
              initialAnswers[index] = '';
            }
          });
        }
        
        setAnswers(initialAnswers);
        
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load quiz data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [quizId]);

  // Timer effect for time-limited quizzes
  useEffect(() => {
    if (!quiz || !quiz.timeLimit || timeRemaining === null || quizCompleted) {
      return;
    }
    
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [quiz, timeRemaining, quizCompleted]);

  // Auto-save answers every 30 seconds
  useEffect(() => {
    if (!attempt || quizCompleted) {
      return;
    }
    
    const autoSaveInterval = setInterval(() => {
      saveAnswers();
    }, 30000); // Save every 30 seconds
    
    return () => clearInterval(autoSaveInterval);
  }, [attempt, answers, quizCompleted]);

  const saveAnswers = async () => {
    if (!attempt || quizCompleted) {
      return;
    }
    
    try {
      // Only save if answers have changed
      if (JSON.stringify(answers) !== JSON.stringify(savedAnswers)) {
        setSavingStatus('Saving...');
        
        await axios.post(`/api/quiz-attempts/${attempt._id}/save-answers`, {
          answers: answers
        });
        
        setSavedAnswers({ ...answers });
        setSavingStatus('Saved');
        
        // Clear the "Saved" message after 3 seconds
        setTimeout(() => {
          setSavingStatus('');
        }, 3000);
      }
    } catch (err) {
      setSavingStatus('Failed to save');
      
      // Clear the error message after 3 seconds
      setTimeout(() => {
        setSavingStatus('');
      }, 3000);
    }
  };

  const handleAnswerChange = (questionIndex, value, option = null) => {
    setAnswers(prev => {
      const newAnswers = { ...prev };
      
      const question = quiz.questions[questionIndex];
      
      if (question.questionType === 'multiple_choice') {
        // For multipconst selectedOptions = mockData.QuizTaker_selectedOptions;lectedOptions = [...newAnswers[questionIndex]];
        
        if (selectedOptions.includes(option)) {
          // Remove if already selected
          const index = selectedOptions.indexOf(option);
          selectedOptions.splice(index, 1);
        } else {
          // Add if not selected
          selectedOptions.push(option);
        }
        
        newAnswers[questionIndex] = selectedOptions;
      } else if (question.questionType === 'single_choice' || question.questionType === 'true_false') {
        // For single choice, just set the value
        newAnswers[questionIndex] = value;
      } else if (question.questionType === 'matching') {
        // For matching, update the mapping
        newAnswers[questionIndex] = {
          ...newAnswers[questionIndex],
          ...value
        };
      } else if (question.questionType === 'fill_in_blanks') {
        // For fill in blanks, update the specific blank
        newAnswers[questionIndex] = {
          ...newAnswers[questionIndex],
          ...value
        };
      } else {
        // For short answer and essay
        newAnswers[questionIndex] = value;
      }
      
      return newAnswers;
    });
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!attempt || submitting) {
      return;
    }
    
    try {
      setSubmitting(true);
      
      // Save answers one last time before submitting
      await saveAnswers();
      
      // Submit the quiz attempt
      const response = await axios.post(`/api/quiz-attempts/${attempt._id}/submit`, {
        answers: answers
      });
      
      setQuizCompleted(true);
      setShowResults(true);
      
      // Update the attempt with the results
      setAttempt(response.data);
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  if (loading) {
    return (
      <div className="quiz-taker loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-taker">
        <div className="error-container">
          <div className="alert alert-danger">{error}</div>
          <button 
            className="btn btn-primary"
            onClick={() => navigate(`/courses/${courseId}`)}
          >
            Back to Course
          </button>
        </div>
      </div>
    );
  }

  if (!quiz || !attempt) {
    return (
      <div className="quiz-taker">
        <div className="error-container">
          <div className="alert alert-danger">Quiz or attempt not found</div>
          <button 
            className="btn btn-primary"
            onClick={() => navigate(`/courses/${courseId}`)}
          >
            Back to Course
          </button>
        </div>
      </div>
    );
  }

  // Show results screen if quiz is completed
  if (showResults) {
    return (
      <div className="quiz-taker">
        <div className="quiz-results">
          <div className="results-header">
            <h2>Quiz Results</h2>
            <div className="quiz-title">{quiz.title}</div>
          </div>
          
          <div className="results-content">
            <div className="score-summary">
              <div className="score-circle">
                <div className="score-percentage">{attempt.score.percentage}%</div>
                <div className="score-label">Score</div>
              </div>
              
              <div className="score-details">
                <div className="score-item">
                  <span className="score-label">Points:</span>
                  <span className="score-value">{attempt.score.points} / {attempt.score.totalPoints}</span>
                </div>
                <div className="score-item">
                  <span className="score-label">Status:</span>
                  <span className={`score-value ${attempt.passed ? 'passed' : 'failed'}`}>
                    {attempt.passed ? 'Passed' : 'Failed'}
                  </span>
                </div>
                <div className="score-item">
                  <span className="score-label">Passing Score:</span>
                  <span className="score-value">{quiz.passingScore}%</span>
                </div>
              </div>
            </div>
            
            {quiz.certificate && quiz.certificate.enabled && attempt.passed && (
              <div className="certificate-info">
                <i className="fas fa-certificate"></i>
                <p>You have earned a certificate for this quiz!</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate(`/certificates/${attempt.certificateId}`)}
                >
                  View Certificate
                </button>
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
                onClick={() => navigate(`/courses/${courseId}`)}
              >
                Back to Course
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Get current question
  const question = quiz.questions[currentQuestion];

  return (
    <div className="quiz-taker">
      <div className="quiz-header">
        <div className="quiz-info">
          <h1>{quiz.title}</h1>
          {quiz.description && <p className="quiz-description">{quiz.description}</p>}
        </div>
        
        <div className="quiz-meta">
          {timeRemaining !== null && (
            <div className="time-remaining">
              <i className="fas fa-clock"></i> {formatTime(timeRemaining)}
            </div>
          )}
          
          <div className="question-progress">
            Question {currentQuestion + 1} of {quiz.questions.length}
          </div>
          
          {savingStatus && (
            <div className="saving-status">
              {savingStatus}
            </div>
          )}
        </div>
      </div>
      
      <div className="quiz-content">
        <div className="question-container">
          <div className="question-header">
            <div className="question-number">Question {currentQuestion + 1}</div>
            <div className="question-points">{question.points} {question.points === 1 ? 'point' : 'points'}</div>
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
                        checked={answers[currentQuestion]?.includes(option._id)}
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
                          value={answers[currentQuestion]?.[pair._id] || ''}
                          onChange={(e) => handleAnswerChange(
                            currentQuestion, 
                            { [pair._id]: e.target.value }
                          )}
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
                        value={answers[currentQuestion]?.[blank.position] || ''}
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
            
            {/* Drag and Drop */}
            {question.questionType === 'drag_and_drop' && (
              <div className="drag-drop-answers">
                <DragAndDropQuestion
                  question={question}
                  onAnswer={(dragDropAnswers) => handleAnswerChange(currentQuestion, { dragDropAnswers })}
                  readOnly={quizCompleted}
                  userAnswer={answers[currentQuestion]}
                />
              </div>
            )}
            
            {/* Hotspot */}
            {question.questionType === 'hotspot' && (
              <div className="hotspot-answers">
                <HotspotQuestion
                  question={question}
                  onAnswer={(hotspotAnswers) => handleAnswerChange(currentQuestion, { hotspotAnswers })}
                  readOnly={quizCompleted}
                  userAnswer={answers[currentQuestion]}
                />
              </div>
            )}
            
            {/* Drawing */}
            {question.questionType === 'drawing' && (
              <div className="drawing-answers">
                <DrawingQuestion
                  question={question}
                  onAnswer={(drawingAnswer) => handleAnswerChange(currentQuestion, { drawingAnswer })}
                  readOnly={quizCompleted}
                  userAnswer={answers[currentQuestion]}
                />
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
        
        {currentQuestion < quiz.questions.length - 1 ? (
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
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        )}
      </div>
      
      <div className="quiz-taker-footer">
        <div className="attempts-info">
          {quiz.maxAttempts > 0 && (
            <div>Attempt {attempt.attemptNumber} of {quiz.maxAttempts}</div>
          )}
        </div>
        
        <button 
          className="btn btn-outline-secondary"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Save & Exit
        </button>
      </div>
    </div>
  );
};

export default QuizTaker;

