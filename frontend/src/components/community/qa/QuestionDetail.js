import React, {useState, useEffect, useCallback} from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './QuestionDetail.css';

// Protected route component
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    return <Navigate to="/login" />;
  }
  
  return children;
};

const QuestionDetail = () => {
  const { t } = useTranslation('courses');
  const { questionId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [questionDetails, setQuestionDetails] = useState(null);
  const [newAnswerContent, setNewAnswerContent] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [newCommentContent, setNewCommentContent] = useState('');
  const [activeCommentId, setActiveCommentId] = useState(null);
  
  // Fetch question details
  useEffect(() => {
    const fetchQuestionData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/community/qa/questions/${questionId}`);
        setQuestionDetails(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching question data:', err);
        setError(err.message || 'Failed to load question data');
        setLoading(false);
      }
    };
    
    fetchQuestionData();
  }, [questionId]);
  
  // Handle answer submission
  const handleAnswerSubmit = async (e) => {
    e.preventDefault();
    if (!newAnswerContent.trim()) {
      return;
    }
    
    try {
      const response = await axios.post(`/api/community/qa/questions/${questionId}/answers`, {
        content: newAnswerContent
      });
      
      // Update question details with new answer
      setQuestionDetails(prev => ({
        ...prev,
        answers: [...prev.answers, response.data]
      }));
      
      setNewAnswerContent('');
    } catch (err) {
      console.error('Error submitting answer:', err);
      setError(err.message || 'Failed to submit answer');
    }
  };

  // Handle comment toggle
  const toggleCommentForm = (commentId) => {
    setActiveCommentId(commentId);
    setShowCommentForm(!showCommentForm);
  };

  // Handle comment submission
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    // Logic to submit comment
    setNewCommentContent('');
    setShowCommentForm(false);
  };

  // Handle upvote
  const handleUpvote = (id, type) => {
    // Logic to handle upvote
    console.log(`Upvoted ${type} with id ${id}`);
  };

  // Handle downvote
  const handleDownvote = (id, type) => {
    // Logic to handle downvote
    console.log(`Downvoted ${type} with id ${id}`);
  };

  // Handle answer change
  const handleAnswerChange = (e) => {
    setNewAnswerContent(e.target.value);
  };

  // Handle comment change
  const handleCommentChange = (e) => {
    setNewCommentContent(e.target.value);
  };
  
  if (loading) {
    return (
      <div className="question-detail-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="question-detail-container error-state">
        <div className="error-message">
          <h2>{t('common:errors.somethingWentWrong')}</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            {t('common:actions.tryAgain')}
          </button>
        </div>
      </div>
    );
  }
  
  if (!questionDetails) {
    return (
      <div className="question-detail-container">
        <div className="not-found-message">
          <h2>{t('courses:qa.questionNotFound')}</h2>
          <Link to="/community/qa">{t('common:actions.backToQuestions')}</Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="question-detail-container">
      <div className="question-header">
        <h1>{mockQuestionDetails.title}</h1>
        <div className="question-meta">
          <span className="question-author">{mockQuestionDetails.author}</span>
          <span className="question-date">{mockQuestionDetails.date}</span>
          <span className="question-views">{mockQuestionDetails.views} {t('views')}</span>
        </div>
        <div className="question-tags">
          {mockQuestionDetails.tags.map((tag, index) => (
            <span key={index} className="tag">{tag}</span>
          ))}
        </div>
      </div>
      
      <div className="question-content">
        <p>{mockQuestionDetails.content}</p>
        
        <div className="question-actions">
          <button onClick={() => handleUpvote(mockQuestionDetails.id, 'question')}>
            {t('upvote')} ({mockQuestionDetails.upvotes})
          </button>
          <button onClick={() => handleDownvote(mockQuestionDetails.id, 'question')}>
            {t('downvote')} ({mockQuestionDetails.downvotes})
          </button>
        </div>
      </div>
      
      <div className="answers-section">
        <h2>{mockQuestionDetails.answers.length} {t('answers')}</h2>
        
        {mockQuestionDetails.answers.map((answer) => (
          <div key={answer.id} className="answer">
            <div className="answer-content">
              <p>{answer.content}</p>
            </div>
            
            <div className="answer-meta">
              <span className="answer-author">{answer.author}</span>
              <span className="answer-date">{answer.date}</span>
            </div>
            
            <div className="answer-actions">
              <button onClick={() => handleUpvote(answer.id, 'answer')}>
                {t('upvote')} ({answer.upvotes})
              </button>
              <button onClick={() => handleDownvote(answer.id, 'answer')}>
                {t('downvote')} ({answer.downvotes})
              </button>
              <button onClick={() => toggleCommentForm(answer.id)}>
                {t('comment')}
              </button>
            </div>
            
            {answer.comments && answer.comments.length > 0 && (
              <div className="comments">
                <h4>{answer.comments.length} {t('comments')}</h4>
                {answer.comments.map((comment) => (
                  <div key={comment.id} className="comment">
                    <p>{comment.content}</p>
                    <div className="comment-meta">
                      <span className="comment-author">{comment.author}</span>
                      <span className="comment-date">{comment.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {showCommentForm && activeCommentId === answer.id && (
              <div className="comment-form">
                <form onSubmit={handleCommentSubmit}>
                  <textarea 
                    value={newCommentContent}
                    onChange={handleCommentChange}
                    placeholder={t('add_comment_placeholder')}
                    required
                  />
                  <button type="submit">{t('submit_comment')}</button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="new-answer-form">
        <h3>{t('your_answer')}</h3>
        <form onSubmit={handleAnswerSubmit}>
          <textarea 
            value={newAnswerContent}
            onChange={handleAnswerChange}
            placeholder={t('answer_placeholder')}
            required
          />
          <button type="submit">{t('submit_answer')}</button>
        </form>
      </div>
    </div>
  );
};

export default QuestionDetail;
