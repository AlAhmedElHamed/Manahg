import React, { useState, useEffect, useCallback } from 'react';
import { ProgressBar, Alert } from 'react-bootstrap';
import axios from 'axios';
import './QuizTimer.css';

/**
 * Quiz Timer Component
 * 
 * Displays a countdown timer for timed quizzes and handles auto-submission
 * when time expires.
 */
const QuizTimer = ({ 
  timeLimit, // in minutes
  attemptId,
  onTimeExpired,
  isCompleted
}) => {
  const [timeRemaining, setTimeRemaining] = useState(timeLimit * 60); // Convert to seconds
  const [warningShown, setWarningShown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate percentage of time remaining
  const calculatePercentage = () => {
    return (timeRemaining / (timeLimit * 60)) * 100;
  };

  // Get variant for progress bar
  const getVariant = () => {
    const percentage = calculatePercentage();
    if (percentage <= 10) return 'danger';
    if (percentage <= 30) return 'warning';
    return 'primary';
  };

  // Auto-submit quiz when time expires
  const autoSubmitQuiz = useCallback(async () => {
    if (submitting || isCompleted) return;
    
    try {
      setSubmitting(true);
      await axios.post(`/api/quiz-attempts/${attemptId}/auto-submit`);
      
      if (onTimeExpired) {
        onTimeExpired();
      }
    } catch (err) {
      console.error('Error auto-submitting quiz:', err);
      setError(err.response?.data?.message || 'Failed to auto-submit quiz');
    } finally {
      setSubmitting(false);
    }
  }, [attemptId, onTimeExpired, submitting, isCompleted]);

  // Timer effect
  useEffect(() => {
    if (isCompleted || timeRemaining <= 0) return;
    
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          autoSubmitQuiz();
          return 0;
        }
        
        // Show warning when 5 minutes remaining
        if (prev === 300 && !warningShown) {
          setWarningShown(true);
        }
        
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timeRemaining, warningShown, autoSubmitQuiz, isCompleted]);

  // Don't show timer if quiz is completed
  if (isCompleted) return null;

  return (
    <div className="quiz-timer">
      {error && <Alert variant="danger">{error}</Alert>}
      
      {warningShown && timeRemaining <= 300 && (
        <Alert variant="warning" className="time-warning">
          <i className="fas fa-exclamation-triangle"></i> Less than 5 minutes remaining!
        </Alert>
      )}
      
      <div className="timer-display">
        <div className="timer-icon">
          <i className="fas fa-clock"></i>
        </div>
        <div className="timer-info">
          <div className="time-remaining">
            Time Remaining: <span className="time-value">{formatTime(timeRemaining)}</span>
          </div>
          <ProgressBar 
            now={calculatePercentage()} 
            variant={getVariant()} 
            className="timer-progress"
          />
        </div>
      </div>
      
      {submitting && (
        <div className="auto-submitting">
          <div className="spinner-border spinner-border-sm" role="status">
            <span className="visually-hidden">Auto-submitting...</span>
          </div>
          <span>Auto-submitting quiz...</span>
        </div>
      )}
    </div>
  );
};

export default QuizTimer;
