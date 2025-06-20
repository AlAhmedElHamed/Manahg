import React, { useState, useEffect } from 'react';
import { Card, Alert, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import StudentAIGradingView from './StudentAIGradingView';
import AIEssayGrading from './AIEssayGrading';
import './QuizAttemptAIGrading.css';

/**
 * Quiz Attempt AI Grading Component
 * 
 * Displays AI grading information for a quiz attempt
 * Shows different views for students and instructors
 */
const QuizAttemptAIGrading = ({ quizAttempt, quiz, isInstructor, onUpdate }) => {
  const { t } = useTranslation('courses');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Check if the quiz has AI grading enabled
  const isAIGradingEnabled = quiz?.aiGradingSettings?.enabled || false;
  
  // Check if there are any essay or short answer questions
  const hasEssayQuestions = quiz?.questions?.some(
    q => q.questionType === 'essay' || q.questionType === 'short_answer'
  ) || false;
  
  // Check if the attempt has any AI-graded answers
  const hasAIGradedAnswers = quizAttempt?.answers?.some(
    a => a.gradedBy === 'ai'
  ) || false;
  
  // Handle student appeal submission
  const handleAppealSubmitted = async (questionId, reason) => {
    try {
      // Update the local state to reflect the appeal
      if (onUpdate) {
        // Create a copy of the quiz attempt
        const updatedAttempt = { ...quizAttempt };
        
        // Find the answer for the question
        const answerIndex = updatedAttempt.answers.findIndex(a => a.questionId === questionId);
        
        if (answerIndex !== -1) {
          // Update the answer with the appeal information
          updatedAttempt.answers[answerIndex] = {
            ...updatedAttempt.answers[answerIndex],
            appeal: {
              reason,
              submittedAt: new Date(),
              status: 'pending'
            }
          };
          
          // Call the onUpdate callback with the updated attempt
          onUpdate(updatedAttempt);
        }
      }
    } catch (err) {
      console.error('Error updating appeal status:', err);
      setError('Failed to update appeal status');
    }
  };
  
  // If AI grading is not enabled or there are no essay questions, don't render anything
  if (!isAIGradingEnabled || !hasEssayQuestions) {
    return null;
  }
  
  // If the attempt is still in progress, don't show AI grading
  if (quizAttempt.status === 'in_progress') {
    return null;
  }
  
  // If there are no AI-graded answers and the user is not an instructor, don't show anything
  if (!hasAIGradedAnswers && !isInstructor) {
    return null;
  }
  
  return (
    <div className="quiz-attempt-ai-grading">
      {error && <Alert variant="danger">{error}</Alert>}
      
      {loading ? (
        <div className="text-center py-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      ) : (
        <>
          {isInstructor ? (
            // Instructor view - show AI grading management
            <AIEssayGrading
              quizId={quiz._id}
              attemptId={quizAttempt._id}
            />
          ) : (
            // Student view - show AI-graded answers and appeal options
            <StudentAIGradingView
              quizAttempt={quizAttempt}
              onAppealSubmitted={handleAppealSubmitted}
            />
          )}
        </>
      )}
    </div>
  );
};

export default QuizAttemptAIGrading;

