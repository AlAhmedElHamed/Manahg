import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './QuizResults.css';

const QuizResults = () => {
  const { courseId, quizId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [quiz, setQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [showAttemptDetails, setShowAttemptDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({
    key: 'completedAt',
    direction: 'desc'
  });
  const [filterConfig, setFilterConfig] = useState({
    status: 'all',
    score: 'all'
  });

  
const fetchData = useCallback(async () => {
      try {
        setLoading(true);
        
        // Fetch quiz details
        const quizResponse = await axios.get(`/api/quizzes/${quizId}`);
        const quizData = quizResponse.data;
        setQuiz(quizData);
        
        // Fetch quiz attempts
        const attemptsResponse = await axios.get(`/api/quiz-attempts/quiz/${quizId}`);
        const attemptsData = attemptsResponse.data;
        setAttempts(attemptsData);
        
        // Calculate statistics
        calculateStats(attemptsData, quizData);
        
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load quiz data');
      } finally {
        setLoading(false);
      }
    }, [quizId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const calculateStats = (attemptsData, quizData) => {
    if (!attemptsData.length) {
      setStats({
        totalAttempts: 0,
        completedAttempts: 0,
        averageScore: 0,
        passRate: 0,
        questionStats: []
      });
      return;
    }
    
    const completedAttempts = attemptsData.filter(attempt => attempt.status === 'completed');
    const passedAttempts = completedAttempts.filter(attempt => attempt.passed);
    
    // Calculate average score
    const totalScore = completedAttempts.reduce((sum, attempt) => sum + attempt.score.percentage, 0);
    const averageScore = completedAttempts.length ? (totalScore / completedAttempts.length).toFixed(1) : 0;
    
    // Calculate pass rate
    const passRate = completedAttempts.length ? ((passedAttempts.length / completedAttempts.length) * 100).toFixed(1) : 0;
    
    // Calculate question statistics
    const questionStats = [];
    
    if (quizData.questions && quizData.questions.length) {
      quizData.questions.forEach((question, index) => {
        const questionAttempts = completedAttempts.filter(attempt => 
          attempt.answers && attempt.answers[index] !== undefined
        );
        
        const correctAnswers = questionAttempts.filter(attempt => 
          attempt.questionResults && 
          attempt.questionResults[index] && 
          attempt.questionResults[index].correct
        );
        
        const correctRate = questionAttempts.length ? 
          ((correctAnswers.length / questionAttempts.length) * 100).toFixed(1) : 0;
        
        questionStats.push({
          questionIndex: index,
          questionText: question.questionText.substring(0, 50) + (question.questionText.length > 50 ? '...' : ''),
          questionType: question.questionType,
          totalAttempts: questionAttempts.length,
          correctAnswers: correctAnswers.length,
          correctRate: correctRate
        });
      });
    }
    
    setStats({
      totalAttempts: attemptsData.length,
      completedAttempts: completedAttempts.length,
      averageScore: averageScore,
      passRate: passRate,
      questionStats: questionStats
    });
  };

  const handleViewAttempt = (attempt) => {
    setSelectedAttempt(attempt);
    setShowAttemptDetails(true);
  };

  const handleCloseAttemptDetails = () => {
    setShowAttemptDetails(false);
    setSelectedAttempt(null);
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleFilterChange = (key, value) => {
    setFilterConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getQuestionTypeLabel = (type) => {
    const types = {
      'multiple_choice': 'Multiple Choice',
      'single_choice': 'Single Choice',
      'true_false': 'True/False',
      'short_answer': 'Short Answer',
      'essay': 'Essay',
      'matching': 'Matching',
      'fill_in_blanks': 'Fill in Blanks'
    };
    return types[type] || type;
  };

  // Apply filters and sorting to attempts
  const filteredAttempts = attempts.filter(attempt => {
    // Filter by status
    if (filterConfig.status !== 'all' && attempt.status !== filterConfig.status) {
      return false;
    }
    
    // Filter by score
    if (filterConfig.score !== 'all') {
      if (filterConfig.score === 'passed' && !attempt.passed) {
        return false;
      }
      if (filterConfig.score === 'failed' && attempt.passed) {
        return false;
      }
    }
    
    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const userNameLower = (attempt.userId.firstName + ' ' + attempt.userId.lastName).toLowerCase();
      const userEmailLower = attempt.userId.email.toLowerCase();
      
      if (!userNameLower.includes(searchLower) && !userEmailLower.includes(searchLower)) {
        return false;
      }
    }
    
    return true;
  });
  
  // Sort filtered attempts
  const sortedAttempts = [...filteredAttempts].sort((a, b) => {
    if (sortConfig.key === 'user') {
      const nameA = (a.userId.firstName + ' ' + a.userId.lastName).toLowerCase();
      const nameB = (b.userId.firstName + ' ' + b.userId.lastName).toLowerCase();
      
      if (sortConfig.direction === 'asc') {
        return nameA.localeCompare(nameB);
      } else {
        return nameB.localeCompare(nameA);
      }
    }
    
    if (sortConfig.key === 'score') {
      const scoreA = a.score?.percentage || 0;
      const scoreB = b.score?.percentage || 0;
      
      if (sortConfig.direction === 'asc') {
        return scoreA - scoreB;
      } else {
        return scoreB - scoreA;
      }
    }
    
    if (sortConfig.key === 'status') {
      if (sortConfig.direction === 'asc') {
        return a.status.localeCompare(b.status);
      } else {
        return b.status.localeCompare(a.status);
      }
    }
    
    if (sortConfig.key === 'startedAt' || sortConfig.key === 'completedAt') {
      const dateA = a[sortConfig.key] ? new Date(a[sortConfig.key]) : new Date(0);
      const dateB = b[sortConfig.key] ? new Date(b[sortConfig.key]) : new Date(0);
      
      if (sortConfig.direction === 'asc') {
        return dateA - dateB;
      } else {
        return dateB - dateA;
      }
    }
    
    return 0;
  });

  if (loading) {
    return (
      <div className="quiz-results loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">{t('common.loading')}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-results">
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

  if (!quiz) {
    return (
      <div className="quiz-results">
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

  return (
    <div className="quiz-results">
      <div className="results-header">
        <div className="header-left">
          <h1>{quiz.title} - Results</h1>
          <p className="quiz-description">{quiz.description}</p>
        </div>
        <div className="header-right">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate(`/courses/${courseId}/quizzes`)}
          >
            <i className="fas fa-arrow-left"></i> Back to Quizzes
          </button>
        </div>
      </div>
      
      {stats && (
        <div className="stats-overview">
          <div className="stats-card">
            <div className="stats-value">{stats.totalAttempts}</div>
            <div className="stats-label">Total Attempts</div>
          </div>
          <div className="stats-card">
            <div className="stats-value">{stats.completedAttempts}</div>
            <div className="stats-label">Completed</div>
          </div>
          <div className="stats-card">
            <div className="stats-value">{stats.averageScore}%</div>
            <div className="stats-label">Average Score</div>
          </div>
          <div className="stats-card">
            <div className="stats-value">{stats.passRate}%</div>
            <div className="stats-label">Pass Rate</div>
          </div>
        </div>
      )}
      
      <div className="results-tabs">
        <div className="tab-headers">
          <div className="tab-header active">Attempts</div>
          <div className="tab-header">Question Analysis</div>
        </div>
        
        <div className="tab-content">
          <div className="tab-pane active">
            <div className="attempts-filters">
              <div className="search-box">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Search by name or email"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
              </div>
              
              <div className="filter-group">
                <label>Status:</label>
                <select 
                  className="form-control"
                  value={filterConfig.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="completed">Completed</option>
                  <option value="in_progress">In Progress</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label>Result:</label>
                <select 
                  className="form-control"
                  value={filterConfig.score}
                  onChange={(e) => handleFilterChange('score', e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="passed">Passed</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
            
            <div className="attempts-table-container">
              <table className="attempts-table">
                <thead>
                  <tr>
                    <th onClick={() => handleSort('user')} className={sortConfig.key === 'user' ? sortConfig.direction : ''}>
                      Student <i className="fas fa-sort"></i>
                    </th>
                    <th onClick={() => handleSort('startedAt')} className={sortConfig.key === 'startedAt' ? sortConfig.direction : ''}>
                      Started <i className="fas fa-sort"></i>
                    </th>
                    <th onClick={() => handleSort('completedAt')} className={sortConfig.key === 'completedAt' ? sortConfig.direction : ''}>
                      Completed <i className="fas fa-sort"></i>
                    </th>
                    <th onClick={() => handleSort('status')} className={sortConfig.key === 'status' ? sortConfig.direction : ''}>
                      Status <i className="fas fa-sort"></i>
                    </th>
                    <th onClick={() => handleSort('score')} className={sortConfig.key === 'score' ? sortConfig.direction : ''}>
                      Score <i className="fas fa-sort"></i>
                    </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedAttempts.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="no-results">No attempts found</td>
                    </tr>
                  ) : (
                    sortedAttempts.map(attempt => (
                      <tr key={attempt._id}>
                        <td>
                          <div className="student-info">
                            <div className="student-name">{attempt.userId.firstName} {attempt.userId.lastName}</div>
                            <div className="student-email">{attempt.userId.email}</div>
                          </div>
                        </td>
                        <td>{formatDate(attempt.startedAt)}</td>
                        <td>{formatDate(attempt.completedAt)}</td>
                        <td>
                          <span className={`status-badge status-${attempt.status}`}>
                            {attempt.status === 'completed' ? 'Completed' : 'In Progress'}
                          </span>
                        </td>
                        <td>
                          {attempt.status === 'completed' ? (
                            <div className="score-info">
                              <div className="score-percentage">{attempt.score.percentage}%</div>
                              <div className="score-points">
                                {attempt.score.points} / {attempt.score.totalPoints}
                              </div>
                              <span className={`status-badge ${attempt.passed ? 'status-passed' : 'status-failed'}`}>
                                {attempt.passed ? 'Passed' : 'Failed'}
                              </span>
                            </div>
                          ) : (
                            <span className="not-available">N/A</span>
                          )}
                        </td>
                        <td>
                          <button 
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleViewAttempt(attempt)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="tab-pane">
            <div className="question-analysis">
              <div className="question-stats-header">
                <div className="question-number">Question</div>
                <div className="question-text">Text</div>
                <div className="question-type">Type</div>
                <div className="question-attempts">Attempts</div>
                <div className="question-correct">Correct</div>
                <div className="question-rate">Success Rate</div>
              </div>
              
              {stats && stats.questionStats.map((questionStat) => (
                <div key={questionStat.questionIndex} className="question-stats-row">
                  <div className="question-number">#{questionStat.questionIndex + 1}</div>
                  <div className="question-text">{questionStat.questionText}</div>
                  <div className="question-type">{getQuestionTypeLabel(questionStat.questionType)}</div>
                  <div className="question-attempts">{questionStat.totalAttempts}</div>
                  <div className="question-correct">{questionStat.correctAnswers}</div>
                  <div className="question-rate">
                    <div className="progress">
                      <div 
                        className="progress-bar" 
                        style={{ width: `${questionStat.correctRate}%` }}
                        aria-valuenow={questionStat.correctRate}
                        aria-valuemin="0"
                        aria-valuemax="100"
                      >
                        {questionStat.correctRate}%
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Attempt Details Modal */}
      {showAttemptDetails && selectedAttempt && (
        <div className="attempt-details-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Attempt Details</h4>
              <button className="close-btn" onClick={handleCloseAttemptDetails}>×</button>
            </div>
            <div className="modal-body">
              <div className="attempt-info">
                <div className="info-row">
                  <div className="info-label">Student:</div>
                  <div className="info-value">{selectedAttempt.userId.firstName} {selectedAttempt.userId.lastName}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">Email:</div>
                  <div className="info-value">{selectedAttempt.userId.email}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">Started:</div>
                  <div className="info-value">{formatDate(selectedAttempt.startedAt)}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">Completed:</div>
                  <div className="info-value">{formatDate(selectedAttempt.completedAt)}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">Status:</div>
                  <div className="info-value">
                    <span className={`status-badge status-${selectedAttempt.status}`}>
                      {selectedAttempt.status === 'completed' ? 'Completed' : 'In Progress'}
                    </span>
                  </div>
                </div>
                {selectedAttempt.status === 'completed' && (
                  <>
                    <div className="info-row">
                      <div className="info-label">Score:</div>
                      <div className="info-value">{selectedAttempt.score.percentage}%</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Points:</div>
                      <div className="info-value">{selectedAttempt.score.points} / {selectedAttempt.score.totalPoints}</div>
                    </div>
                    <div className="info-row">
                      <div className="info-label">Result:</div>
                      <div className="info-value">
                        <span className={`status-badge ${selectedAttempt.passed ? 'status-passed' : 'status-failed'}`}>
                          {selectedAttempt.passed ? 'Passed' : 'Failed'}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
              
              <div className="attempt-questions">
                <h5>Questions and Answers</h5>
                
                {quiz.questions.map((question, index) => {
                  const userAnswer = selectedAttempt.answers ? selectedAttempt.answers[index] : null;
                  const questionResult = selectedAttempt.questionResults ? selectedAttempt.questionResults[index] : null;
                  
                  return (
                    <div key={index} className="question-review">
                      <div className="question-header">
                        <div className="question-number">Question #{index + 1}</div>
                        {questionResult && (
                          <div className={`question-result ${questionResult.correct ? 'correct' : 'incorrect'}`}>
                            {questionResult.correct ? 'Correct' : 'Incorrect'}
                          </div>
                        )}
                      </div>
                      
                      <div className="question-text">{question.questionText}</div>
                      
                      <div className="answer-review">
                        <div className="answer-label">Student's Answer:</div>
                        
                        {/* Multiple Choice */}
                        {question.questionType === 'multiple_choice' && userAnswer && (
                          <div className="multiple-choice-review">
                            {question.options.map(option => {
                              const isSelected = userAnswer.includes(option._id);
                              const isCorrect = option.isCorrect;
                              
                              let className = 'option-review';
                              if (isSelected && isCorrect) className += ' correct-selected';
                              else if (isSelected && !isCorrect) className += ' incorrect-selected';
                              else if (!isSelected && isCorrect) className += ' correct-not-selected';
                              
                              return (
                                <div key={option._id} className={className}>
                                  <span className="option-marker">
                                    {isSelected ? '✓' : '○'}
                                  </span>
                                  <span className="option-text">{option.optionText}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        
                        {/* Single Choice or True/False */}
                        {(question.questionType === 'single_choice' || question.questionType === 'true_false') && userAnswer && (
                          <div className="single-choice-review">
                            {question.options.map(option => {
                              const isSelected = userAnswer === option._id;
                              const isCorrect = option.isCorrect;
                              
                              let className = 'option-review';
                              if (isSelected && isCorrect) className += ' correct-selected';
                              else if (isSelected && !isCorrect) className += ' incorrect-selected';
                              else if (!isSelected && isCorrect) className += ' correct-not-selected';
                              
                              return (
                                <div key={option._id} className={className}>
                                  <span className="option-marker">
                                    {isSelected ? '✓' : '○'}
                                  </span>
                                  <span className="option-text">{option.optionText}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        
                        {/* Short Answer */}
                        {question.questionType === 'short_answer' && (
                          <div className="short-answer-review">
                            <div className="user-answer">
                              {userAnswer || <span className="no-answer">No answer provided</span>}
                            </div>
                            <div className="correct-answer">
                              <span className="answer-label">Correct Answer:</span>
                              <span className="answer-text">{question.correctAnswer}</span>
                            </div>
                          </div>
                        )}
                        
                        {/* Essay */}
                        {question.questionType === 'essay' && (
                          <div className="essay-answer-review">
                            <div className="user-answer">
                              {userAnswer || <span className="no-answer">No answer provided</span>}
                            </div>
                            {questionResult && questionResult.feedback && (
                              <div className="answer-feedback">
                                <span className="feedback-label">Feedback:</span>
                                <span className="feedback-text">{questionResult.feedback}</span>
                              </div>
                            )}
                          </div>
                        )}
                        
                        {/* Matching */}
                        {question.questionType === 'matching' && userAnswer && (
                          <div className="matching-review">
                            {question.matchingPairs.map(pair => {
                              const userMatch = userAnswer[pair._id];
                              const matchedPair = userMatch ? 
                                question.matchingPairs.find(p => p._id === userMatch) : null;
                              
                              const isCorrect = userMatch === pair._id;
                              
                              return (
                                <div key={pair._id} className={`matching-pair-review ${isCorrect ? 'correct' : 'incorrect'}`}>
                                  <div className="pair-left">{pair.left}</div>
                                  <div className="pair-arrow">→</div>
                                  <div className="pair-right">
                                    {matchedPair ? matchedPair.right : <span className="no-match">No match selected</span>}
                                  </div>
                                  {!isCorrect && (
                                    <div className="correct-match">
                                      <span className="correct-label">Correct match:</span>
                                      <span className="correct-text">{pair.right}</span>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                        
                        {/* Fill in Blanks */}
                        {question.questionType === 'fill_in_blanks' && userAnswer && (
                          <div className="blanks-review">
                            {question.blanks.map(blank => {
                              const userBlankAnswer = userAnswer[blank.position];
                              const isCorrect = userBlankAnswer && 
                                userBlankAnswer.trim().toLowerCase() === blank.answer.trim().toLowerCase();
                              
                              return (
                                <div key={blank.position} className={`blank-review ${isCorrect ? 'correct' : 'incorrect'}`}>
                                  <div className="blank-position">Blank #{blank.position}</div>
                                  <div className="blank-user-answer">
                                    <span className="answer-label">Student's answer:</span>
                                    <span className="answer-text">
                                      {userBlankAnswer || <span className="no-answer">No answer provided</span>}
                                    </span>
                                  </div>
                                  {!isCorrect && (
                                    <div className="blank-correct-answer">
                                      <span className="correct-label">Correct answer:</span>
                                      <span className="correct-text">{blank.answer}</span>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseAttemptDetails}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizResults;
