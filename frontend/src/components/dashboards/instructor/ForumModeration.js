import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './ForumModeration.css';

const ForumModeration = ({ instructorId }) => {
  const [discussions, setDiscussions] = useState([]);
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredDiscussions, setFilteredDiscussions] = useState([]);
  
  const { t } = useTranslation();
  
  useEffect(() => {
    fetchData();
  }, [instructorId, fetchData]);
  
  useEffect(() => {
    filterDiscussions();
  }, [filter, searchQuery, discussions]);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock data
      const mockDiscussions = [
        {
          id: 'disc-1',
          title: 'Understanding React Context API',
          content: 'I\'m having trouble understanding when to use the Context API versus Redux. Can someone explain the key differences and use cases?',
          course: 'React Fundamentals',
          author: {
            id: 'student-1',
            name: 'Alex Johnson',
            avatar: 'https://i.pravatar.cc/150?img=1'
          },
          createdAt: '2025-05-20T14:30:00',
          updatedAt: '2025-05-22T09:15:00',
          status: 'active',
          flagged: false,
          pinned: true,
          views: 56,
          replies: [
            {
              id: 'reply-1-1',
              content: 'The Context API is great for passing data through the component tree without having to pass props down manually at every level. It\'s ideal for global themes, user authentication, or any data that many components need.\n\nRedux, on the other hand, is more powerful for complex state management with actions, reducers, and middleware. It\'s better suited for applications with complex state interactions or when you need time-travel debugging.',
              author: {
                id: 'student-2',
                name: 'Sarah Williams',
                avatar: 'https://i.pravatar.cc/150?img=5'
              },
              createdAt: '2025-05-20T15:45:00',
              flagged: false
            },
            {
              id: 'reply-1-2',
              content: 'To add to Sarah\'s explanation, Context API is built into React, so there\'s no need for additional dependencies. It\'s simpler to set up but doesn\'t have the developer tools and middleware ecosystem that Redux offers.\n\nI typically use Context for simpler applications and Redux when I need more robust state management or when the app might grow significantly in complexity.',
              author: {
                id: 'instructor-1',
                name: 'Professor Davis',
                avatar: 'https://i.pravatar.cc/150?img=12',
                isInstructor: true
              },
              createdAt: '2025-05-21T10:30:00',
              flagged: false
            },
            {
              id: 'reply-1-3',
              content: 'Thanks for the explanations! That helps a lot. So it sounds like Context is good for simpler global state needs, while Redux is better for more complex state management scenarios.',
              author: {
                id: 'student-1',
                name: 'Alex Johnson',
                avatar: 'https://i.pravatar.cc/150?img=1'
              },
              createdAt: '2025-05-21T11:15:00',
              flagged: false
            }
          ]
        },
        {
          id: 'disc-2',
          title: 'Best practices for handling API errors',
          content: 'What are some best practices for handling API errors in a React application? I\'m currently just using try/catch blocks, but I feel like there might be more elegant solutions.',
          course: 'Advanced JavaScript',
          author: {
            id: 'student-3',
            name: 'Michael Chen',
            avatar: 'https://i.pravatar.cc/150?img=3'
          },
          createdAt: '2025-05-21T16:00:00',
          updatedAt: '2025-05-22T08:30:00',
          status: 'active',
          flagged: false,
          pinned: false,
          views: 32,
          replies: [
            {
              id: 'reply-2-1',
              content: 'One approach I find useful is to create a custom hook for API calls that handles errors consistently. Something like:\n\n```jsx\nconst useApi = (apiFunc) => {\n  const [data, setData] = useState(null);\n  const [error, setError] = useState(null);\n  const [loading, setLoading] = useState(false);
const fetchData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock data
      const mockDiscussions = [
        {
          id: 'disc-1',
          title: 'Understanding React Context API',
          content: 'I\'m having trouble understanding when to use the Context API versus Redux. Can someone explain the key differences and use cases?',
          course: 'React Fundamentals',
          author: {
            id: 'student-1',
            name: 'Alex Johnson',
            avatar: 'https://i.pravatar.cc/150?img=1'
          },
          createdAt: '2025-05-20T14:30:00',
          updatedAt: '2025-05-22T09:15:00',
          status: 'active',
          flagged: false,
          pinned: true,
          views: 56,
          replies: [
            {
              id: 'reply-1-1',
              content: 'The Context API is great for passing data through the component tree without having to pass props down manually at every level. It\'s ideal for global themes, user authentication, or any data that many components need.\n\nRedux, on the other hand, is more powerful for complex state management with actions, reducers, and middleware. It\'s better suited for applications with complex state interactions or when you need time-travel debugging.',
              author: {
                id: 'student-2',
                name: 'Sarah Williams',
                avatar: 'https://i.pravatar.cc/150?img=5'
              },
              createdAt: '2025-05-20T15:45:00',
              flagged: false
            },
            {
              id: 'reply-1-2',
              content: 'To add to Sarah\'s explanation, Context API is built into React, so there\'s no need for additional dependencies. It\'s simpler to set up but doesn\'t have the developer tools and middleware ecosystem that Redux offers.\n\nI typically use Context for simpler applications and Redux when I need more robust state management or when the app might grow significantly in complexity.',
              author: {
                id: 'instructor-1',
                name: 'Professor Davis',
                avatar: 'https://i.pravatar.cc/150?img=12',
                isInstructor: true
              },
              createdAt: '2025-05-21T10:30:00',
              flagged: false
            },
            {
              id: 'reply-1-3',
              content: 'Thanks for the explanations! That helps a lot. So it sounds like Context is good for simpler global state needs, while Redux is better for more complex state management scenarios.',
              author: {
                id: 'student-1',
                name: 'Alex Johnson',
                avatar: 'https://i.pravatar.cc/150?img=1'
              },
              createdAt: '2025-05-21T11:15:00',
              flagged: false
            }
          ]
        },
        {
          id: 'disc-2',
          title: 'Best practices for handling API errors',
          content: 'What are some best practices for handling API errors in a React application? I\'m currently just using try/catch blocks, but I feel like there might be more elegant solutions.',
          course: 'Advanced JavaScript',
          author: {
            id: 'student-3',
            name: 'Michael Chen',
            avatar: 'https://i.pravatar.cc/150?img=3'
          },
          createdAt: '2025-05-21T16:00:00',
          updatedAt: '2025-05-22T08:30:00',
          status: 'active',
          flagged: false,
          pinned: false,
          views: 32,
          replies: [
            {
              id: 'reply-2-1',
              content: 'One approach I find useful is to create a custom hook for API calls that handles errors consistently. Something like:\n\n```jsx\nconst useApi = (apiFunc) => {\n  const [data, setData] = useState(null);\n  const [error, setError] = useState(null);\n  const [loading, setLoading] = useState(false);\n\n  const execute = async (...args) => {\n    try {\n      setLoading(true);\n      setError(null);\n      const result = await apiFunc(...args);\n      setData(result);\n      return result;\n    } catch (err) {\n      setError(err);\n      // You could also log to a service like Sentry here\n    } finally {\n      setLoading(false);\n    }\n  }, []);\n\n  const execute = async (...args) => {\n    try {\n      setLoading(true);\n      setError(null);\n      const result = await apiFunc(...args);\n      setData(result);\n      return result;\n    } catch (err) {\n      setError(err);\n      // You could also log to a service like Sentry here\n    } finally {\n      setLoading(false);\n    }\n  };\n\n  return { data, error, loading, execute };\n};\n```\n\nThis way, you have consistent error handling across your app.',
              author: {
                id: 'student-4',
                name: 'Emily Rodriguez',
                avatar: 'https://i.pravatar.cc/150?img=9'
              },
              createdAt: '2025-05-21T17:20:00',
              flagged: false
            }
          ]
        },
        {
          id: 'disc-3',
          title: 'Microservices architecture question',
          content: 'I\'m designing a system with microservices and I\'m wondering about the best way to handle inter-service communication. Should I use REST, gRPC, or message queues? What are the trade-offs?',
          course: 'Node.js Microservices',
          author: {
            id: 'student-5',
            name: 'David Kim',
            avatar: 'https://i.pravatar.cc/150?img=7'
          },
          createdAt: '2025-05-22T09:00:00',
          updatedAt: '2025-05-22T09:00:00',
          status: 'active',
          flagged: false,
          pinned: false,
          views: 18,
          replies: []
        },
        {
          id: 'disc-4',
          title: 'Inappropriate content - please remove',
          content: 'Check out this amazing deal on discount software! [link removed]',
          course: 'Full Stack Development',
          author: {
            id: 'student-6',
            name: 'Anonymous User',
            avatar: 'https://i.pravatar.cc/150?img=11'
          },
          createdAt: '2025-05-22T07:45:00',
          updatedAt: '2025-05-22T07:45:00',
          status: 'flagged',
          flagged: true,
          pinned: false,
          views: 5,
          replies: []
        }
      ];
      
      setDiscussions(mockDiscussions);
      setFilteredDiscussions(mockDiscussions);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching forum data:', error);
      setLoading(false);
    }
  };
  
  const filterDiscussions = () => {
    let filtered = [...discussions];
    
    // Apply status filter
    if (filter === 'flagged') {
      filtered = filtered.filter(disc => disc.flagged);
    } else if (filter === 'unanswered') {
      filtered = filtered.filter(disc => disc.replies.length === 0);
    } else if (filter === 'pinned') {
      filtered = filtered.filter(disc => disc.pinned);
    }
    
    // Apply search filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(disc => 
        disc.title.toLowerCase().includes(query) ||
        disc.content.toLowerCase().includes(query) ||
        disc.author.name.toLowerCase().includes(query) ||
        disc.course.toLowerCase().includes(query) ||
        disc.replies.some(reply => 
          reply.content.toLowerCase().includes(query) ||
          reply.author.name.toLowerCase().includes(query)
        )
      );
    }
    
    setFilteredDiscussions(filtered);
  };
  
  const handleSelectDiscussion = (discussion) => {
    setSelectedDiscussion(discussion);
    setReply('');
  };
  
  const handleReplyChange = (e) => {
    setReply(e.target.value);
  };
  
  const handleSubmitReply = (e) => {
    e.preventDefault();
    
    if (!reply.trim() || !selectedDiscussion) return;
    
    const newReply = {
      id: `reply-${selectedDiscussion.id}-${Date.now()}`,
      content: reply.trim(),
      author: {
        id: 'instructor-1',
        name: 'Professor Davis',
        avatar: 'https://i.pravatar.cc/150?img=12',
        isInstructor: true
      },
      createdAt: new Date().toISOString(),
      flagged: false
    };
    
    const updatedReplies = [...selectedDiscussion.replies, newReply];
    
    const updatedDiscussion = {
      ...selectedDiscussion,
      replies: updatedReplies,
      updatedAt: new Date().toISOString()
    };
    
    // Update discussions list
    const updatedDiscussions = discussions.map(disc => 
      disc.id === selectedDiscussion.id ? updatedDiscussion : disc
    );
    
    setDiscussions(updatedDiscussions);
    setSelectedDiscussion(updatedDiscussion);
    setReply('');
    
    // Reapply filters
    filterDiscussions();
  };
  
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };
  
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };
  
  const handleTogglePin = (discussion) => {
    const updatedDiscussions = discussions.map(disc => 
      disc.id === discussion.id 
        ? { ...disc, pinned: !disc.pinned } 
        : disc
    );
    
    setDiscussions(updatedDiscussions);
    
    if (selectedDiscussion && selectedDiscussion.id === discussion.id) {
      setSelectedDiscussion({ ...selectedDiscussion, pinned: !selectedDiscussion.pinned });
    }
    
    // Reapply filters
    filterDiscussions();
  };
  
  const handleRemoveFlag = (discussion) => {
    const updatedDiscussions = discussions.map(disc => 
      disc.id === discussion.id 
        ? { ...disc, flagged: false, status: 'active' } 
        : disc
    );
    
    setDiscussions(updatedDiscussions);
    
    if (selectedDiscussion && selectedDiscussion.id === discussion.id) {
      setSelectedDiscussion({ ...selectedDiscussion, flagged: false, status: 'active' });
    }
    
    // Reapply filters
    filterDiscussions();
  };
  
  const handleDeleteDiscussion = (discussion) => {
    if (window.confirm(t('instructor.forum.confirmDelete'))) {
      const updatedDiscussions = discussions.filter(disc => disc.id !== discussion.id);
      
      setDiscussions(updatedDiscussions);
      
      if (selectedDiscussion && selectedDiscussion.id === discussion.id) {
        setSelectedDiscussion(null);
      }
      
      // Reapply filters
      filterDiscussions();
    }
  };
  
  const handleRemoveReply = (discussionId, replyId) => {
    if (window.confirm(t('instructor.forum.confirmDeleteReply'))) {
      const discussion = discussions.find(disc => disc.id === discussionId);
      
      if (!discussion) return;
      
      const updatedReplies = discussion.replies.filter(reply => reply.id !== replyId);
      
      const updatedDiscussion = {
        ...discussion,
        replies: updatedReplies,
        updatedAt: new Date().toISOString()
      };
      
      const updatedDiscussions = discussions.map(disc => 
        disc.id === discussionId ? updatedDiscussion : disc
      );
      
      setDiscussions(updatedDiscussions);
      
      if (selectedDiscussion && selectedDiscussion.id === discussionId) {
        setSelectedDiscussion(updatedDiscussion);
      }
      
      // Reapply filters
      filterDiscussions();
    }
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const getTimeSince = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffDay > 0) {
      return diffDay === 1 
        ? t('instructor.forum.dayAgo', { count: diffDay }) 
        : t('instructor.forum.daysAgo', { count: diffDay });
    }
    
    if (diffHour > 0) {
      return diffHour === 1 
        ? t('instructor.forum.hourAgo', { count: diffHour }) 
        : t('instructor.forum.hoursAgo', { count: diffHour });
    }
    
    if (diffMin > 0) {
      return diffMin === 1 
        ? t('instructor.forum.minuteAgo', { count: diffMin }) 
        : t('instructor.forum.minutesAgo', { count: diffMin });
    }
    
    return t('instructor.forum.justNow');
  };
  
  const renderDiscussionsList = () => {
    return (
      <div className="discussions-list">
        <div className="forum-controls">
          <div className="search-container">
            <input 
              type="text"
              className="search-input"
              placeholder={t('instructor.forum.searchDiscussions')}
              value={searchQuery}
              onChange={handleSearchChange}
            />
            <i className="fas fa-search search-icon"></i>
          </div>
          
          <div className="filter-controls">
            <button 
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => handleFilterChange('all')}
            >
              {t('instructor.forum.all')}
            </button>
            <button 
              className={`filter-btn ${filter === 'flagged' ? 'active' : ''}`}
              onClick={() => handleFilterChange('flagged')}
            >
              {t('instructor.forum.flagged')}
            </button>
            <button 
              className={`filter-btn ${filter === 'unanswered' ? 'active' : ''}`}
              onClick={() => handleFilterChange('unanswered')}
            >
              {t('instructor.forum.unanswered')}
            </button>
            <button 
              className={`filter-btn ${filter === 'pinned' ? 'active' : ''}`}
              onClick={() => handleFilterChange('pinned')}
            >
              {t('instructor.forum.pinned')}
            </button>
          </div>
        </div>
        
        {filteredDiscussions.length === 0 ? (
          <div className="empty-list-message">
            {searchQuery 
              ? t('instructor.forum.noSearchResults') 
              : t('instructor.forum.noDiscussions')}
          </div>
        ) : (
          filteredDiscussions.map(discussion => (
            <div 
              key={discussion.id} 
              className={`discussion-item ${selectedDiscussion?.id === discussion.id ? 'selected' : ''} ${discussion.flagged ? 'flagged' : ''}`}
              onClick={() => handleSelectDiscussion(discussion)}
            >
              <div className="discussion-header">
                <div className="discussion-title">
                  {discussion.pinned && <i className="fas fa-thumbtack pin-icon"></i>}
                  {discussion.title}
                </div>
                <div className="discussion-meta">
                  <div className="discussion-course">{discussion.course}</div>
                  <div className="discussion-time">{getTimeSince(discussion.updatedAt)}</div>
                </div>
              </div>
              
              <div className="discussion-stats">
                <div className="stat-item">
                  <i className="fas fa-eye"></i> {discussion.views}
                </div>
                <div className="stat-item">
                  <i className="fas fa-reply"></i> {discussion.replies.length}
                </div>
                {discussion.flagged && (
                  <div className="flag-indicator">
                    <i className="fas fa-flag"></i> {t('instructor.forum.flagged')}
                  </div>
                )}
              </div>
              
              <div className="discussion-author">
                <img 
                  src={discussion.author.avatar} 
                  alt={discussion.author.name}
                  className="author-avatar"
                />
                <span className="author-name">{discussion.author.name}</span>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };
  
  const renderDiscussionDetail = () => {
    if (!selectedDiscussion) {
      return (
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h3>{t('instructor.forum.selectDiscussion')}</h3>
          <p>{t('instructor.forum.selectDiscussionDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="discussion-detail">
        <div className="detail-header">
          <div className="header-content">
            <h3 className="discussion-title">
              {selectedDiscussion.pinned && <i className="fas fa-thumbtack pin-icon"></i>}
              {selectedDiscussion.title}
            </h3>
            <div className="discussion-meta">
              <div className="meta-item">
                <i className="fas fa-book"></i> {selectedDiscussion.course}
              </div>
              <div className="meta-item">
                <i className="fas fa-calendar"></i> {formatDate(selectedDiscussion.createdAt)}
              </div>
              <div className="meta-item">
                <i className="fas fa-eye"></i> {selectedDiscussion.views} {t('instructor.forum.views')}
              </div>
            </div>
          </div>
          
          <div className="header-actions">
            <button 
              className={`action-btn ${selectedDiscussion.pinned ? 'active' : ''}`}
              onClick={() => handleTogglePin(selectedDiscussion)}
              title={selectedDiscussion.pinned ? t('instructor.forum.unpin') : t('instructor.forum.pin')}
            >
              <i className="fas fa-thumbtack"></i>
            </button>
            
            {selectedDiscussion.flagged && (
              <button 
                className="action-btn"
                onClick={() => handleRemoveFlag(selectedDiscussion)}
                title={t('instructor.forum.removeFlag')}
              >
                <i className="fas fa-flag-slash"></i>
              </button>
            )}
            
            <button 
              className="action-btn delete-btn"
              onClick={() => handleDeleteDiscussion(selectedDiscussion)}
              title={t('instructor.forum.delete')}
            >
              <i className="fas fa-trash"></i>
            </button>
          </div>
        </div>
        
        <div className="discussion-content">
          <div className="post-header">
            <div className="author-info">
              <img 
                src={selectedDiscussion.author.avatar} 
                alt={selectedDiscussion.author.name}
                className="author-avatar"
              />
              <div className="author-details">
                <div className="author-name">{selectedDiscussion.author.name}</div>
                <div className="post-time">{formatDate(selectedDiscussion.createdAt)}</div>
              </div>
            </div>
          </div>
          
          <div className="post-content">
            {selectedDiscussion.content.split('\n').map((line, index) => (
              <div key={index} className="content-line">
                {line || <br />}
              </div>
            ))}
          </div>
        </div>
        
        <div className="replies-section">
          <h4 className="replies-title">
            {selectedDiscussion.replies.length > 0 
              ? t('instructor.forum.replies', { count: selectedDiscussion.replies.length }) 
              : t('instructor.forum.noReplies')}
          </h4>
          
          {selectedDiscussion.replies.length > 0 && (
            <div className="replies-list">
              {selectedDiscussion.replies.map(reply => (
                <div key={reply.id} className={`reply-item ${reply.author.isInstructor ? 'instructor-reply' : ''}`}>
                  <div className="reply-header">
                    <div className="author-info">
                      <img 
                        src={reply.author.avatar} 
                        alt={reply.author.name}
                        className="author-avatar"
                      />
                      <div className="author-details">
                        <div className="author-name">
                          {reply.author.name}
                          {reply.author.isInstructor && (
                            <span className="instructor-badge">{t('instructor.forum.instructor')}</span>
                          )}
                        </div>
                        <div className="post-time">{formatDate(reply.createdAt)}</div>
                      </div>
                    </div>
                    
                    <div className="reply-actions">
                      {reply.author.isInstructor && (
                        <button 
                          className="action-btn delete-btn"
                          onClick={() => handleRemoveReply(selectedDiscussion.id, reply.id)}
                          title={t('instructor.forum.deleteReply')}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="reply-content">
                    {reply.content.split('\n').map((line, index) => (
                      <div key={index} className="content-line">
                        {line || <br />}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="reply-form">
            <h4 className="form-title">{t('instructor.forum.yourReply')}</h4>
            <form onSubmit={handleSubmitReply}>
              <textarea 
                className="reply-input"
                value={reply}
                onChange={handleReplyChange}
                placeholder={t('instructor.forum.replyPlaceholder')}
                rows="4"
              ></textarea>
              
              <div className="form-actions">
                <button 
                  type="submit" 
                  className="submit-btn"
                  disabled={!reply.trim()}
                >
                  {t('instructor.forum.postReply')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="forum-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.forum.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="forum-moderation">
      <div className="forum-header">
        <h3>{t('instructor.forum.title')}</h3>
      </div>
      
      <div className="forum-grid">
        <div className="forum-sidebar">
          {renderDiscussionsList()}
        </div>
        <div className="forum-detail">
          {renderDiscussionDetail()}
        </div>
      </div>
    </div>
  );
};

export default ForumModeration;
