import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './QuestionList.css';

const QuestionList = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  // Mock data for questions
  const mockQuestions = [
    {
      id: 1,
      title: 'How do I implement authentication in a React application?',
      content: 'I\'m building a React application and need to implement user authentication. What are the best practices for this?',
      author: {
        id: 101,
        name: 'John Doe',
        avatar: 'https://picsum.photos/40',
        role: 'Student'
      },
      course: {
        id: 1,
        title: 'Advanced React Development'
      },
      createdAt: '2025-05-10T14:30:00',
      updatedAt: '2025-05-10T16:45:00',
      status: 'answered',
      answerCount: 3,
      viewCount: 45,
      upvotes: 12,
      isFollowing: true,
      tags: ['react', 'authentication', 'security']
    },
    {
      id: 2,
      title: 'What\'s the difference between useMemo and useCallback?',
      content: 'I\'m confused about when to use useMemo vs useCallback in React. Can someone explain the key differences?',
      author: {
        id: 102,
        name: 'Sarah Johnson',
        avatar: 'https://picsum.photos/40',
        role: 'Student'
      },
      course: {
        id: 1,
        title: 'Advanced React Development'
      },
      createdAt: '2025-05-09T10:15:00',
      updatedAt: '2025-05-09T11:30:00',
      status: 'answered',
      answerCount: 2,
      viewCount: 38,
      upvotes: 8,
      isFollowing: false,
      tags: ['react', 'hooks', 'performance']
    },
    {
      id: 3,
      title: 'How to handle state in complex forms?',
      content: 'I\'m working with a complex form that has nested fields. What\'s the best approach to manage state in this scenario?',
      author: {
        id: 103,
        name: 'Michael Chen',
        avatar: 'https://picsum.photos/40',
        role: 'Student'
      },
      course: {
        id: 2,
        title: 'Form Handling in Modern JavaScript'
      },
      createdAt: '2025-05-08T09:45:00',
      updatedAt: null,
      status: 'unanswered',
      answerCount: 0,
      viewCount: 22,
      upvotes: 5,
      isFollowing: false,
      tags: ['forms', 'state-management', 'react']
    },
    {
      id: 4,
      title: 'Best practices for CSS architecture in large applications',
      content: 'I\'m working on a large application and want to know the best practices for organizing CSS to keep it maintainable.',
      author: {
        id: 104,
        name: 'Emily Rodriguez',
        avatar: 'https://picsum.photos/40',
        role: 'Student'
      },
      course: {
        id: 3,
        title: 'CSS Mastery'
      },
      createdAt: '2025-05-07T16:20:00',
      updatedAt: '2025-05-07T18:30:00',
      status: 'answered',
      answerCount: 4,
      viewCount: 56,
      upvotes: 15,
      isFollowing: true,
      tags: ['css', 'architecture', 'best-practices']
    },
    {
      id: 5,
      title: 'How to optimize database queries in a Node.js application?',
      content: 'My Node.js application is experiencing slow performance due to database queries. How can I optimize them?',
      author: {
        id: 105,
        name: 'David Kim',
        avatar: 'https://picsum.photos/40',
        role: 'Student'
      },
      course: {
        id: 4,
        title: 'Node.js Backend Development'
      },
      createdAt: '2025-05-06T11:10:00',
      updatedAt: null,
      status: 'unanswered',
      answerCount: 0,
      viewCount: 18,
      upvotes: 3,
      isFollowing: false,
      tags: ['node.js', 'database', 'performance']
    }
  ];

  // Mock data for courses
  const mockCourses = [
    { id: 1, title: 'Advanced React Development' },
    { id: 2, title: 'Form Handling in Modern JavaScript' },
    { id: 3, title: 'CSS Mastery' },
    { id: 4, title: 'Node.js Backend Development' },
    { id: 5, title: 'Python for Data Science' }
  ];

  // Filter questions based on search query, status, and course
  const filteredQuestions = mockQuestions.filter(question => {
    const matchesSearch = 
      question.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      question.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || question.status === statusFilter;
    
    const matchesCourse = courseFilter === 'all' || question.course.id.toString() === courseFilter;
    
    return matchesSearch && matchesStatus && matchesCourse;
  });

  // Sort questions based on selected sort option
  const sortedQuestions = [...filteredQuestions].sort((a, b) => {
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
  });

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
              {mockCourses.map(course => (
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
