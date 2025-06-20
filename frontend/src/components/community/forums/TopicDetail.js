import React, {useState, useEffect, useCallback} from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Button, Badge, Form, Alert, Dropdown } from 'react-bootstrap';
import { 
  FaUser, FaRegClock, FaThumbsUp, FaReply, FaPaperclip, 
  FaTag, FaFlag, FaEllipsisV, FaEdit, FaTrash, FaThumbtack,
  FaBullhorn, FaShare, FaBookmark
} from 'react-icons/fa';
import './TopicDetail.css';
import axios from 'axios';

// API endpoints
const TOPIC_API = '/api/community/forums/topics';
const REPLIES_API = '/api/community/forums/replies';

const TopicDetail = () => {
  const { t } = useTranslation('courses');
  const { forumId, topicId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [topicDetails, setTopicDetails] = useState(null);
  const [replies, setReplies] = useState([]);
  const navigate = useNavigate();
  const [replyContent, setReplyContent] = useState('');
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyError, setReplyError] = useState('');
  const [replySuccess, setReplySuccess] = useState(false);
  const [editingReplyId, setEditingReplyId] = useState(null);
  const [editReplyContent, setEditReplyContent] = useState('');
  const [userLikes, setUserLikes] = useState({});

  // Fetch topic details and replies
  useEffect(() => {
    const fetchTopicData = async () => {
      setLoading(true);
      try {
        // Fetch topic details
        const topicResponse = await axios.get(`${TOPIC_API}/${topicId}`);
        setTopicDetails(topicResponse.data);
        
        // Fetch replies
        const repliesResponse = await axios.get(`${REPLIES_API}?topicId=${topicId}`);
        setReplies(repliesResponse.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching topic data:', err);
        setError(err.message || 'Failed to load topic data');
        setLoading(false);
      }
    };
    
    fetchTopicData();
  }, [topicId]);

  // Format date to relative time
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) {
      return t('community.justNow');
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return t('community.minutesAgo', { count: minutes });
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return t('community.hoursAgo', { count: hours });
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return t('community.daysAgo', { count: days });
    }
  };
  
  // Format date to full date
  const formatFullDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Handle like/unlike
  const handleLike = (id) => {
    setUserLikes(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
    
    // In a real app, this would be an API call to update likes
    if (id === topicDetails.id) {
      setTopicDetails(prev => ({
        ...prev,
        likes: prev.likes + (userLikes[id] ? -1 : 1)
      }));
    } else {
      setReplies(prev => 
        prev.map(reply => 
          reply.id === id 
            ? { ...reply, likes: reply.likes + (userLikes[id] ? -1 : 1) }
            : reply
        )
      );
    }
  };
  
  // Handle reply submission
  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) {
      setReplyError('Reply content cannot be empty');
      return;
    }

    try {
      // Post reply to API
      const response = await axios.post(REPLIES_API, {
        topicId,
        content: replyContent
      });
      
      // Add new reply to the list
      setReplies([...replies, response.data]);
      
      setReplySuccess(true);
      setReplyContent('');
      setShowReplyForm(false);
      setReplyError('');
      
      // Hide success message after 3 seconds
      setTimeout(() => {
        setReplySuccess(false);
      }, 3000);
    } catch (err) {
      console.error('Error posting reply:', err);
      setReplyError(err.message || 'Failed to post reply');
    }
  };
  
  // Handle topic actions
  const handleTopicAction = (action) => {
    // In a real app, these would be API calls
    switch (action) {
      case 'edit':
        navigate(`/community/forums/${forumId}/topics/${topicId}/edit`);
        break;
      case 'delete':
        if (window.confirm(t('community.confirmDeleteTopic'))) {
          // Delete topic
          navigate(`/community/forums/${forumId}`);
        }
        break;
      case 'pin':
        setTopic(prev => ({ ...prev, isPinned: !prev.isPinned }));
        break;
      case 'announce':
        setTopic(prev => ({ ...prev, isAnnouncement: !prev.isAnnouncement }));
        break;
      case 'bookmark':
        // Bookmark topic
        alert(t('community.topicBookmarked'));
        break;
      case 'share':
        // Share topic
        navigator.clipboard.writeText(window.location.href);
        alert(t('community.linkCopied'));
        break;
      case 'report':
        // Report topic
        alert(t('community.topicReported'));
        break;
      default:
        break;
    }
  };
  
  if (!topic) {
    return <div className="loading">{t('community.loading')}</div>;
  }
  
  if (loading) {
    return (
      <div className="topic-detail-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="topic-detail-container error-state">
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
  
  if (!topicDetails) {
    return (
      <div className="topic-detail-container">
        <Alert variant="warning">
          {t('courses:forum.topicNotFound')}
        </Alert>
        <Button as={Link} to={`/community/forums/${forumId}`}>
          {t('common:actions.goBack')}
        </Button>
      </div>
    );
  }
  
  return (
    <div className="topic-detail-container">
      <div className="topic-navigation">
        <Link to={`/community/forums/${forumId}`} className="back-link">
          &larr; {t('community.backToForum')}
        </Link>
      </div>
      
      <Card className="topic-card">
        <Card.Header className="topic-header">
          <div className="topic-header-content">
            <h2 className="topic-title">{topic.title}</h2>
            <div className="topic-badges">
              {topic.isPinned && (
                <Badge bg="primary" className="topic-badge">
                  <FaThumbtack className="badge-icon" /> {t('community.pinned')}
                </Badge>
              )}
              {topic.isAnnouncement && (
                <Badge bg="danger" className="topic-badge">
                  <FaBullhorn className="badge-icon" /> {t('community.announcement')}
                </Badge>
              )}
              {topic.tags.map((tag, index) => (
                <Badge key={index} bg="secondary" className="topic-badge">
                  <FaTag className="badge-icon" /> {tag}
                </Badge>
              ))}
            </div>
          </div>
          <Dropdown className="topic-actions">
            <Dropdown.Toggle variant="light" id="dropdown-topic-actions">
              <FaEllipsisV />
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => handleTopicAction('edit')}>
                <FaEdit className="action-icon" /> {t('community.edit')}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleTopicAction('delete')}>
                <FaTrash className="action-icon" /> {t('community.delete')}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleTopicAction('pin')}>
                <FaThumbtack className="action-icon" /> {topic.isPinned ? t('community.unpin') : t('community.pin')}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleTopicAction('announce')}>
                <FaBullhorn className="action-icon" /> {topic.isAnnouncement ? t('community.unannounce') : t('community.announce')}
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={() => handleTopicAction('bookmark')}>
                <FaBookmark className="action-icon" /> {t('community.bookmark')}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleTopicAction('share')}>
                <FaShare className="action-icon" /> {t('community.share')}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleTopicAction('report')}>
                <FaFlag className="action-icon" /> {t('community.report')}
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </Card.Header>
        <Card.Body className="topic-body">
          <div className="post-container">
            <div className="post-sidebar">
              <div className="author-info">
                <img src={topic.author.avatar} alt={topic.author.name} className="author-avatar" />
                <div className="author-name">{topic.author.name}</div>
                <div className="author-role">{topic.author.role}</div>
                <div className="author-posts">
                  {t('community.posts')}: {topic.author.posts}
                </div>
              </div>
            </div>
            <div className="post-content">
              <div className="post-meta">
                <span className="post-date">
                  <FaRegClock className="meta-icon" /> {formatFullDate(topic.date)}
                </span>
                <span className="post-views">
                  <FaUser className="meta-icon" /> {topic.views} {t('community.views')}
                </span>
              </div>
              <div className="post-text" dangerouslySetInnerHTML={{ __html: topic.content }} />
              {topic.attachments.length > 0 && (
                <div className="post-attachments">
                  <h4>
                    <FaPaperclip className="attachment-icon" /> {t('community.attachments')}
                  </h4>
                  <ul className="attachment-list">
                    {topic.attachments.map((attachment, index) => (
                      <li key={index} className="attachment-item">
                        <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                          {attachment.name}
                        </a>
                        <span className="attachment-size">({attachment.size})</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="post-actions">
                <Button 
                  variant={userLikes[topic.id] ? "primary" : "outline-primary"} 
                  className="like-btn"
                  onClick={() => handleLike(topic.id)}
                >
                  <FaThumbsUp className="action-icon" /> {topic.likes} {t('community.likes')}
                </Button>
                <Button 
                  variant="outline-secondary" 
                  className="reply-btn"
                  onClick={() => setShowReplyForm(true)}
                >
                  <FaReply className="action-icon" /> {t('community.reply')}
                </Button>
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>
      
      <div className="replies-container">
        <h3 className="replies-title">
          {t('community.replies')} ({replies.length})
        </h3>
        
        {replies.map((reply, index) => (
          <Card key={reply.id} className="reply-card">
            <Card.Body>
              <div className="post-container">
                <div className="post-sidebar">
                  <div className="author-info">
                    <img src={reply.author.avatar} alt={reply.author.name} className="author-avatar" />
                    <div className="author-name">{reply.author.name}</div>
                    <div className="author-role">{reply.author.role}</div>
                    <div className="author-posts">
                      {t('community.posts')}: {reply.author.posts}
                    </div>
                  </div>
                </div>
                <div className="post-content">
                  <div className="post-meta">
                    <span className="post-date">
                      <FaRegClock className="meta-icon" /> {formatRelativeTime(reply.date)}
                    </span>
                    <span className="post-number">#{index + 1}</span>
                  </div>
                  <div className="post-text" dangerouslySetInnerHTML={{ __html: reply.content }} />
                  {reply.attachments.length > 0 && (
                    <div className="post-attachments">
                      <h4>
                        <FaPaperclip className="attachment-icon" /> {t('community.attachments')}
                      </h4>
                      <ul className="attachment-list">
                        {reply.attachments.map((attachment, idx) => (
                          <li key={idx} className="attachment-item">
                            <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                              {attachment.name}
                            </a>
                            <span className="attachment-size">({attachment.size})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="post-actions">
                    <Button 
                      variant={userLikes[reply.id] ? "primary" : "outline-primary"} 
                      className="like-btn"
                      onClick={() => handleLike(reply.id)}
                    >
                      <FaThumbsUp className="action-icon" /> {reply.likes} {t('community.likes')}
                    </Button>
                    <Button 
                      variant="outline-secondary" 
                      className="reply-btn"
                      onClick={() => setShowReplyForm(true)}
                    >
                      <FaReply className="action-icon" /> {t('community.reply')}
                    </Button>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        ))}
      </div>
      
      <div className="reply-form-container">
        {!showReplyForm ? (
          <Button 
            variant="primary" 
            className="show-reply-form-btn"
            onClick={() => setShowReplyForm(true)}
          >
            <FaReply className="btn-icon" /> {t('community.writeReply')}
          </Button>
        ) : (
          <Card className="reply-form-card">
            <Card.Header>
              <h4>{t('community.writeReply')}</h4>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmitReply}>
                <Form.Group className="mb-3">
                  <Form.Control 
                    as="textarea" 
                    rows={5} 
                    value={newReply}
                    onChange={(e) => setNewReply(e.target.value)}
                    placeholder={t('community.writeYourReply')}
                    disabled={isSubmitting}
                  />
                </Form.Group>
                <div className="form-actions">
                  <Button 
                    variant="secondary" 
                    onClick={() => {
                      setShowReplyForm(false);
                      setError(null);
                    }}
                    disabled={isSubmitting}
                  >
                    {t('community.cancel')}
                  </Button>
                  <Button 
                    variant="primary" 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t('community.submitting') : t('community.submitReply')}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        )}
      </div>
    </div>
  );
};

export default TopicDetail;
