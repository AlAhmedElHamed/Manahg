import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './QuestionList.css';

const QuestionList = () => {
  const { t } = useTranslation('courses');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [questions, setQuestions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch questions and courses data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [questionsResponse, coursesResponse] = await Promise.all([
          axios.get('/api/community/qa/questions'),
          axios.get('/api/courses')
        ]);
        
        setQuestions(questionsResponse.data);
        setCourses(coursesResponse.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message || 'Failed to load data');
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Filter questions based on search query, status, and course
  const filteredQuestions = questions.filter(question => {
    const matchesSearch = 
      question.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      question.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || question.status === statusFilter;
    
    const matchesCourse = courseFilter === 'all' || question.course.id.toString() === courseFilter;
    
    return matchesSearch && matchesStatus && matchesCourse;
  });

  // Sort questions based on selected sort option
  const sortedQuestions = filteredQuestions.length > 0 ? [...filteredQuestions].sort((a, b) => {
    if (sortBy === 'recent') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === 'popular') {
      return b.viewCount - a.viewCount;
    } else if (sortBy === 'mostUpvoted') {
      return b.upvotes - a.upvotes;
    } else if (sortBy === 'mostAnswers') {
      return b.answerCount - a.answerCount;
    }
    return 0;
  }) : [];

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return t('community.today');
    } else if (diffDays === 1) {
      return t('community.yesterday');
    } else if (diffDays < 7) {
      return t('community.daysAgo', { count: diffDays });
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <div className="question-list-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="question-list-container error-state">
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

  return (
    <div className="question-list-container">
      <div className="question-list-header">
        <h1>{t('community.qaSection')}</h1>
        <p>{t('community.qaDescription')}</p>
      </div>

      <div className="question-list-actions">
        <div className="search-filter-container">
          <div className="search-box">
            <input
              type="text"
              placeholder={t('community.searchQuestionsPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <i className="search-icon">🔍</i>
          </div>

          <div className="filter-options">
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label={t('community.filterByStatus')}
            >
              <option value="all">{t('community.allQuestions')}</option>
              <option value="answered">{t('community.answered')}</option>
              <option value="unanswered">{t('community.unanswered')}</option>
            </select>

            <select 
              value={courseFilter} 
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label={t('community.filterByCourse')}
            >
              <option value="all">{t('community.allCourses')}</option>
              {courses.map(course => (
                <option key={course.id} value={course.id.toString()}>
                  {course.title}
                </option>
              ))}
            </select>

            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              aria-label={t('community.sortBy')}
            >
              <option value="recent">{t('community.mostRecent')}</option>
              <option value="popular">{t('community.mostViewed')}</option>
              <option value="mostUpvoted">{t('community.mostUpvoted')}</option>
              <option value="mostAnswers">{t('community.mostAnswers')}</option>
            </select>
          </div>
        </div>

        <button className="ask-question-btn">
          {t('community.askQuestion')}
        </button>
      </div>

      {sortedQuestions.length === 0 ? (
        <div className="no-questions-message">
          <p>{t('community.noQuestionsFound')}</p>
        </div>
      ) : (
        <div className="questions-list">
          {sortedQuestions.map(question => (
            <div key={question.id} className="question-card">
              <div className="question-stats">
                <div className="stat">
                  <span className="stat-value">{question.upvotes}</span>
                  <span className="stat-label">{t('community.votes')}</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{question.answerCount}</span>
                  <span className="stat-label">{t('community.answers')}</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{question.viewCount}</span>
                  <span className="stat-label">{t('community.views')}</span>
                </div>
              </div>
              
              <div className="question-content">
                <Link to={`/community/qa/${question.id}`} className="question-title">
                  {question.title}
                </Link>
                <p className="question-excerpt">{question.content}</p>
                
                <div className="question-meta">
                  <div className="question-tags">
                    {question.tags.map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                  
                  <div className="question-author">
                    <img src={question.author.avatar} alt={question.author.name} />
                    <div className="author-info">
                      <span className="author-name">{question.author.name}</span>
                      <span className="post-date">{formatDate(question.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="question-status">
                <span className={`status-badge ${question.status}`}>
                  {question.status === 'answered' ? t('community.answered') : t('community.unanswered')}
                </span>
                <span className="course-name">{question.course.title}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuestionList;
