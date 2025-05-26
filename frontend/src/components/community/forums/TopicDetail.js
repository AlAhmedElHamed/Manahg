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

// Mock data for topic details - in a real app, this would come from an API
const mockTopicDetails = {
  id: 1,
  title: 'How to approach the final project?',
  content: `<p>I'm working on the final project for the course and I'm having trouble understanding the requirements. Can someone help clarify what's expected?</p>
  <p>Specifically, I'm confused about:</p>
  <ul>
    <li>The scope of the project</li>
    <li>What technologies we're allowed to use</li>
    <li>The deadline for submission</li>
  </ul>
  <p>Any help would be greatly appreciated!</p>`,
  author: {
    id: 101,
    name: 'John Smith',
    avatar: 'https://picsum.photos/50',
    role: 'Student',
    joinDate: '2024-09-15T00:00:00',
    postCount: 42
  },
  createdAt: '2025-05-09T10:15:00',
  lastReply: '2025-05-11T14:30:00',
  replies: 24,
  views: 156,
  likes: 12,
  isPinned: true,
  isAnnouncement: false,
  hasAttachments: true,
  attachments: [
    {
      id: 1,
      name: 'project_guidelines.pdf',
      size: '1.2 MB',
      url: '#'
    }
  ],
  tags: ['projects', 'help']
};

// Mock data for replies - in a real app, this would come from an API
const mockReplies = [
  {
    id: 101,
    content: `<p>Hi John,</p>
    <p>The final project requirements are actually outlined in the Week 8 materials. Here's a quick summary:</p>
    <ul>
      <li>You need to create a full-stack application using the technologies we've learned</li>
      <li>The application should solve a real-world problem</li>
      <li>You can use any of the frameworks we've covered in the course</li>
      <li>The deadline is May 30th</li>
    </ul>
    <p>Hope this helps!</p>`,
    author: {
      id: 102,
      name: 'Sarah Johnson',
      avatar: 'https://picsum.photos/50',
      role: 'Instructor',
      joinDate: '2023-06-20T00:00:00',
      postCount: 156
    },
    createdAt: '2025-05-09T11:30:00',
    isInstructorResponse: true,
    likes: 8,
    hasAttachments: false,
    attachments: []
  },
  {
    id: 102,
    content: `<p>I had the same question! Thanks for asking this, and thanks @Sarah for the clarification.</p>
    <p>I'm thinking of building a project management tool for my final project. Has anyone else decided what they're building yet?</p>`,
    author: {
      id: 103,
      name: 'Michael Brown',
      avatar: 'https://picsum.photos/50',
      role: 'Student',
      joinDate: '2024-10-05T00:00:00',
      postCount: 27
    },
    createdAt: '2025-05-09T13:45:00',
    isInstructorResponse: false,
    likes: 3,
    hasAttachments: false,
    attachments: []
  },
  {
    id: 103,
    content: `<p>@John I'm attaching the detailed project rubric that might help you understand the expectations better.</p>
    <p>Everyone, please remember that your project should demonstrate the skills you've learned throughout the course. Focus on quality over quantity!</p>`,
    author: {
      id: 104,
      name: 'David Wilson',
      avatar: 'https://picsum.photos/50',
      role: 'Teaching Assistant',
      joinDate: '2024-01-15T00:00:00',
      postCount: 89
    },
    createdAt: '2025-05-10T09:20:00',
    isInstructorResponse: true,
    likes: 15,
    hasAttachments: true,
    attachments: [
      {
        id: 2,
        name: 'project_rubric.pdf',
        size: '850 KB',
        url: '#'
      }
    ]
  },
  {
    id: 104,
    content: `<p>Thanks everyone for the clarification! This is really helpful.</p>
    <p>@Michael I'm planning to build an e-commerce platform for my project. Maybe we can exchange ideas sometime?</p>`,
    author: {
      id: 101,
      name: 'John Smith',
      avatar: 'https://picsum.photos/50',
      role: 'Student',
      joinDate: '2024-09-15T00:00:00',
      postCount: 42
    },
    createdAt: '2025-05-10T14:10:00',
    isInstructorResponse: false,
    likes: 2,
    hasAttachments: false,
    attachments: []
  }
];

const TopicDetail = () => {
  const { t } = useTranslation();
  const { forumId, topicId } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [replies, setReplies] = useState([]);
  const [newReply, setNewReply] = useState('');
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [userLikes, setUserLikes] = useState({});
  
  // Simulate API call to fetch topic details and replies
  useEffect(() => {
    // In a real app, these would be API calls
    setTopic(mockTopicDetails);
    setReplies(mockReplies);
    
    // Initialize likes state
    const likesState = {};
    likesState[mockTopicDetails.id] = false;
    mockReplies.forEach(reply => {
      likesState[reply.id] = false;
    });
    setUserLikes(likesState);
    
    // Simulate incrementing view count
    // In a real app, this would be an API call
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
    if (id === topic.id) {
      setTopic(prev => ({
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
  const handleSubmitReply = (e) => {
    e.preventDefault();
    
    if (!newReply.trim()) {
      setError(t('community.replyCannotBeEmpty'));
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    // In a real app, this would be an API call to submit the reply
    setTimeout(() => {
      const newReplyObj = {
        id: Date.now(),
        content: `<p>${newReply}</p>`,
        author: {
          id: 101, // Current user ID
          name: 'John Smith', // Current user name
          avatar: 'https://picsum.photos/50',
          role: 'Student',
          joinDate: '2024-09-15T00:00:00',
          postCount: 43 // Incremented
        },
        createdAt: new Date().toISOString(),
        isInstructorResponse: false,
        likes: 0,
        hasAttachments: false,
        attachments: []
      };
      
      setReplies(prev => [...prev, newReplyObj]);
      setTopic(prev => ({
        ...prev,
        replies: prev.replies + 1,
        lastReply: new Date().toISOString()
      }));
      
      setNewReply('');
      setShowReplyForm(false);
      setIsSubmitting(false);
      
      // Initialize like state for the new reply
      setUserLikes(prev => ({
        ...prev,
        [newReplyObj.id]: false
      }));
    }, 1000);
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
            </div>
          </div>
          <div className="topic-actions">
            <Dropdown>
              <Dropdown.Toggle variant="light" id="topic-actions-dropdown">
                <FaEllipsisV />
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => handleTopicAction('edit')}>
                  <FaEdit className="dropdown-icon" /> {t('community.edit')}
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleTopicAction('delete')}>
                  <FaTrash className="dropdown-icon" /> {t('community.delete')}
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={() => handleTopicAction('pin')}>
                  <FaThumbtack className="dropdown-icon" /> 
                  {topic.isPinned ? t('community.unpin') : t('community.pin')}
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleTopicAction('announce')}>
                  <FaBullhorn className="dropdown-icon" /> 
                  {topic.isAnnouncement ? t('community.removeAnnouncement') : t('community.makeAnnouncement')}
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={() => handleTopicAction('bookmark')}>
                  <FaBookmark className="dropdown-icon" /> {t('community.bookmark')}
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleTopicAction('share')}>
                  <FaShare className="dropdown-icon" /> {t('community.share')}
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleTopicAction('report')}>
                  <FaFlag className="dropdown-icon" /> {t('community.report')}
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Card.Header>
        
        <Card.Body className="topic-body">
          <div className="post-container">
            <div className="post-sidebar">
              <div className="author-info">
                <img src={topic.author.avatar} alt={topic.author.name} className="author-avatar" />
                <div className="author-name">
                  <Link to={`/community/profile/${topic.author.id}`}>
                    {topic.author.name}
                  </Link>
                </div>
                <Badge bg="info" className="author-role">
                  {topic.author.role}
                </Badge>
                <div className="author-stats">
                  <div className="stat">
                    <FaUser className="stat-icon" />
                    <span>{t('community.joined')}: {new Date(topic.author.joinDate).toLocaleDateString()}</span>
                  </div>
                  <div className="stat">
                    <FaRegClock className="stat-icon" />
                    <span>{t('community.posts')}: {topic.author.postCount}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="post-content">
              <div className="post-meta">
                <span className="post-date" title={formatFullDate(topic.createdAt)}>
                  {formatRelativeTime(topic.createdAt)}
                </span>
                <span className="post-number">#1</span>
              </div>
              
              <div className="post-text" dangerouslySetInnerHTML={{ __html: topic.content }} />
              
              {topic.hasAttachments && (
                <div className="post-attachments">
                  <h6>
                    <FaPaperclip /> {t('community.attachments')}
                  </h6>
                  <ul className="attachments-list">
                    {topic.attachments.map(attachment => (
                      <li key={attachment.id}>
                        <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                          {attachment.name} ({attachment.size})
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {topic.tags.length > 0 && (
                <div className="post-tags">
                  {topic.tags.map(tag => (
                    <Badge 
                      key={tag} 
                      bg="secondary" 
                      className="topic-tag"
                    >
                      <FaTag className="tag-icon" /> {tag}
                    </Badge>
                  ))}
                </div>
              )}
              
              <div className="post-actions">
                <Button 
                  variant={userLikes[topic.id] ? "primary" : "outline-primary"} 
                  size="sm"
                  onClick={() => handleLike(topic.id)}
                >
                  <FaThumbsUp /> {userLikes[topic.id] ? t('community.liked') : t('community.like')} ({topic.likes})
                </Button>
                <Button 
                  variant="outline-secondary" 
                  size="sm"
                  onClick={() => setShowReplyForm(true)}
                >
                  <FaReply /> {t('community.reply')}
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
          <Card key={reply.id} className={`reply-card ${reply.isInstructorResponse ? 'instructor-response' : ''}`}>
            <Card.Body className="reply-body">
              <div className="post-container">
                <div className="post-sidebar">
                  <div className="author-info">
                    <img src={reply.author.avatar} alt={reply.author.name} className="author-avatar" />
                    <div className="author-name">
                      <Link to={`/community/profile/${reply.author.id}`}>
                        {reply.author.name}
                      </Link>
                    </div>
                    <Badge bg={reply.isInstructorResponse ? "warning" : "info"} className="author-role">
                      {reply.author.role}
                    </Badge>
                    <div className="author-stats">
                      <div className="stat">
                        <FaUser className="stat-icon" />
                        <span>{t('community.joined')}: {new Date(reply.author.joinDate).toLocaleDateString()}</span>
                      </div>
                      <div className="stat">
                        <FaRegClock className="stat-icon" />
                        <span>{t('community.posts')}: {reply.author.postCount}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="post-content">
                  <div className="post-meta">
                    <span className="post-date" title={formatFullDate(reply.createdAt)}>
                      {formatRelativeTime(reply.createdAt)}
                    </span>
                    <span className="post-number">#{index + 2}</span>
                  </div>
                  
                  <div className="post-text" dangerouslySetInnerHTML={{ __html: reply.content }} />
                  
                  {reply.hasAttachments && (
                    <div className="post-attachments">
                      <h6>
                        <FaPaperclip /> {t('community.attachments')}
                      </h6>
                      <ul className="attachments-list">
                        {reply.attachments.map(attachment => (
                          <li key={attachment.id}>
                            <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                              {attachment.name} ({attachment.size})
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div className="post-actions">
                    <Button 
                      variant={userLikes[reply.id] ? "primary" : "outline-primary"} 
                      size="sm"
                      onClick={() => handleLike(reply.id)}
                    >
                      <FaThumbsUp /> {userLikes[reply.id] ? t('community.liked') : t('community.like')} ({reply.likes})
                    </Button>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => {
                        setShowReplyForm(true);
                        setNewReply(`@${reply.author.name} `);
                      }}
                    >
                      <FaReply /> {t('community.reply')}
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
            <FaReply /> {t('community.postReply')}
          </Button>
        ) : (
          <Card className="reply-form-card">
            <Card.Header>
              <h5>{t('community.postReply')}</h5>
            </Card.Header>
            <Card.Body>
              {error && (
                <Alert variant="danger" onClose={() => setError(null)} dismissible>
                  {error}
                </Alert>
              )}
              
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
                      setNewReply('');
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
