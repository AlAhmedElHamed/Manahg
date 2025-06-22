import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Modal, Alert, InputGroup, Dropdown, Breadcrumb } from 'react-bootstrap';
import { FaComments, FaReply, FaThumbsUp, FaThumbsDown, FaBookmark, FaFlag, FaEdit, FaTrash, FaShare, FaArrowLeft, FaClock, FaEye, FaThumbtack, FaLock, FaQuoteLeft, FaImage, FaLink, FaBold, FaItalic, FaListUl, FaCode, FaSmile } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import './DiscussionDetailPage.css';

const DiscussionDetailPage = () => {
  const { discussionId } = useParams();
  const [discussion, setDiscussion] = useState(null);
  const [replies, setReplies] = useState([]);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [editContent, setEditContent] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [sortBy, setSortBy] = useState('oldest');
  const [loading, setLoading] = useState(true);
  const [userVotes, setUserVotes] = useState({});
  const [bookmarked, setBookmarked] = useState(false);

  // Mock data for demonstration
  const mockDiscussion = {
    id: 'disc-001',
    title: 'How to handle state management in large React applications?',
    content: `I'm working on a large React project with multiple teams and struggling with state management. The application has grown significantly and we're facing several challenges:

1. **State synchronization** across different components
2. **Performance issues** with frequent re-renders
3. **Code maintainability** as the state logic becomes complex
4. **Team coordination** when multiple developers work on the same features

I've been considering different approaches:

- **Redux Toolkit** for centralized state management
- **Zustand** for a lighter alternative
- **React Context** with useReducer for specific domains
- **SWR/React Query** for server state

What are your experiences with these approaches? What would you recommend for a team of 8-10 developers working on a customer-facing e-commerce platform?

Any insights, best practices, or lessons learned would be greatly appreciated!`,
    author: {
      id: 'user-002',
      name: 'Alice Developer',
      avatar: '/api/placeholder/40/40',
      role: 'student',
      reputation: 320,
      joinDate: '2023-06-15',
      postsCount: 45
    },
    category: {
      id: 'technical',
      name: 'Technical Support',
      color: '#dc3545'
    },
    tags: ['react', 'state-management', 'redux', 'context', 'performance'],
    isPinned: false,
    isLocked: false,
    createdAt: '2024-01-14T16:45:00Z',
    updatedAt: '2024-01-15T13:45:00Z',
    views: 156,
    likes: 28,
    dislikes: 1,
    isBookmarked: false
  };

  const mockReplies = [
    {
      id: 'reply-001',
      content: `Great question! I've been through similar challenges in my previous project. Here's what worked for us:

**For large applications, I'd recommend a hybrid approach:**

1. **Redux Toolkit** for global application state (user auth, theme, etc.)
2. **React Query** for all server state management
3. **Local state** (useState/useReducer) for component-specific state

This separation of concerns really helped our team. Redux Toolkit reduced boilerplate significantly compared to vanilla Redux, and React Query eliminated most of our data fetching complexity.

**Key benefits we saw:**
- Reduced prop drilling
- Better caching and synchronization
- Easier testing
- Clear separation between client and server state

Would be happy to share some code examples if you're interested!`,
      author: {
        id: 'user-003',
        name: 'Mike Expert',
        avatar: '/api/placeholder/40/40',
        role: 'instructor',
        reputation: 1250,
        joinDate: '2022-03-10',
        postsCount: 234
      },
      createdAt: '2024-01-14T17:30:00Z',
      updatedAt: '2024-01-14T17:30:00Z',
      likes: 15,
      dislikes: 0,
      parentId: null,
      level: 0
    },
    {
      id: 'reply-002',
      content: `@Mike Expert Thanks for the detailed response! Could you share how you handled the Redux store structure? Did you use feature-based slices or domain-based organization?`,
      author: {
        id: 'user-002',
        name: 'Alice Developer',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 320,
        joinDate: '2023-06-15',
        postsCount: 45
      },
      createdAt: '2024-01-14T18:15:00Z',
      updatedAt: '2024-01-14T18:15:00Z',
      likes: 3,
      dislikes: 0,
      parentId: 'reply-001',
      level: 1
    },
    {
      id: 'reply-003',
      content: `We used feature-based slices with RTK Query for API calls. Here's our structure:

\`\`\`
store/
├── slices/
│   ├── authSlice.js
│   ├── cartSlice.js
│   ├── productSlice.js
│   └── uiSlice.js
├── api/
│   ├── authApi.js
│   ├── productApi.js
│   └── orderApi.js
└── index.js
\`\`\`

Each slice handles its own domain logic, and we use RTK Query for all server interactions. This made it much easier for different team members to work on different features without conflicts.`,
      author: {
        id: 'user-003',
        name: 'Mike Expert',
        avatar: '/api/placeholder/40/40',
        role: 'instructor',
        reputation: 1250,
        joinDate: '2022-03-10',
        postsCount: 234
      },
      createdAt: '2024-01-14T19:00:00Z',
      updatedAt: '2024-01-14T19:00:00Z',
      likes: 8,
      dislikes: 0,
      parentId: 'reply-002',
      level: 2
    },
    {
      id: 'reply-004',
      content: `I'd also suggest considering **Zustand** if you want something lighter than Redux. We migrated from Redux to Zustand in our last project and the developer experience was much better.

Zustand pros:
- Much less boilerplate
- TypeScript support out of the box
- No providers needed
- Smaller bundle size

For a team of 8-10 developers, the learning curve is also much gentler.`,
      author: {
        id: 'user-004',
        name: 'Sarah Frontend',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 180,
        joinDate: '2023-09-20',
        postsCount: 28
      },
      createdAt: '2024-01-15T09:30:00Z',
      updatedAt: '2024-01-15T09:30:00Z',
      likes: 12,
      dislikes: 1,
      parentId: null,
      level: 0
    },
    {
      id: 'reply-005',
      content: `Interesting point about Zustand! How did you handle middleware and dev tools compared to Redux?`,
      author: {
        id: 'user-005',
        name: 'Tom Developer',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 95,
        joinDate: '2023-11-05',
        postsCount: 12
      },
      createdAt: '2024-01-15T10:15:00Z',
      updatedAt: '2024-01-15T10:15:00Z',
      likes: 2,
      dislikes: 0,
      parentId: 'reply-004',
      level: 1
    },
    {
      id: 'reply-006',
      content: `Great question! Zustand has excellent dev tools support through the devtools middleware:

\`\`\`javascript
import { devtools } from 'zustand/middleware'

const useStore = create(
  devtools(
    (set) => ({
      // your store logic
    }),
    {
      name: 'my-store',
    }
  )
)
\`\`\`

For middleware, you can easily compose them:
- persist middleware for localStorage
- immer middleware for immutable updates
- subscribeWithSelector for selective subscriptions

The ecosystem is growing rapidly and the community is very active!`,
      author: {
        id: 'user-004',
        name: 'Sarah Frontend',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 180,
        joinDate: '2023-09-20',
        postsCount: 28
      },
      createdAt: '2024-01-15T11:00:00Z',
      updatedAt: '2024-01-15T11:00:00Z',
      likes: 6,
      dislikes: 0,
      parentId: 'reply-005',
      level: 2
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setDiscussion(mockDiscussion);
      setReplies(mockReplies);
      setBookmarked(mockDiscussion.isBookmarked);
      setLoading(false);
    }, 1000);
  }, [discussionId]);

  const handleReply = () => {
    if (!replyContent.trim()) {
      alert('Please enter a reply');
      return;
    }

    const newReply = {
      id: `reply-${Date.now()}`,
      content: replyContent,
      author: {
        id: 'current-user',
        name: 'Current User',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 100,
        joinDate: '2024-01-01',
        postsCount: 5
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likes: 0,
      dislikes: 0,
      parentId: replyingTo?.id || null,
      level: replyingTo ? replyingTo.level + 1 : 0
    };

    setReplies([...replies, newReply]);
    setReplyContent('');
    setReplyingTo(null);
    setShowReplyModal(false);
  };

  const handleVote = (type, itemId, itemType = 'discussion') => {
    const voteKey = `${itemType}-${itemId}`;
    const currentVote = userVotes[voteKey];
    
    if (currentVote === type) {
      // Remove vote
      setUserVotes(prev => {
        const newVotes = { ...prev };
        delete newVotes[voteKey];
        return newVotes;
      });
    } else {
      // Add or change vote
      setUserVotes(prev => ({
        ...prev,
        [voteKey]: type
      }));
    }

    // Update the item's vote count
    if (itemType === 'discussion') {
      setDiscussion(prev => ({
        ...prev,
        likes: type === 'like' ? prev.likes + 1 : prev.likes,
        dislikes: type === 'dislike' ? prev.dislikes + 1 : prev.dislikes
      }));
    } else {
      setReplies(prev => prev.map(reply => 
        reply.id === itemId
          ? {
              ...reply,
              likes: type === 'like' ? reply.likes + 1 : reply.likes,
              dislikes: type === 'dislike' ? reply.dislikes + 1 : reply.dislikes
            }
          : reply
      ));
    }
  };

  const toggleBookmark = () => {
    setBookmarked(!bookmarked);
    setDiscussion(prev => ({
      ...prev,
      isBookmarked: !bookmarked
    }));
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      'instructor': { variant: 'primary', label: 'Instructor' },
      'ta': { variant: 'info', label: 'TA' },
      'student': { variant: 'secondary', label: 'Student' },
      'admin': { variant: 'danger', label: 'Admin' }
    };
    
    const config = roleConfig[role] || { variant: 'secondary', label: role };
    return <Badge bg={config.variant} className="role-badge">{config.label}</Badge>;
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now - time) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return time.toLocaleDateString();
  };

  const sortedReplies = [...replies].sort((a, b) => {
    switch (sortBy) {
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'most-liked':
        return b.likes - a.likes;
      default:
        return 0;
    }
  });

  const buildReplyTree = (replies) => {
    const replyMap = new Map();
    const rootReplies = [];

    // First pass: create map of all replies
    replies.forEach(reply => {
      replyMap.set(reply.id, { ...reply, children: [] });
    });

    // Second pass: build tree structure
    replies.forEach(reply => {
      if (reply.parentId && replyMap.has(reply.parentId)) {
        replyMap.get(reply.parentId).children.push(replyMap.get(reply.id));
      } else {
        rootReplies.push(replyMap.get(reply.id));
      }
    });

    return rootReplies;
  };

  const renderReply = (reply, depth = 0) => {
    const voteKey = `reply-${reply.id}`;
    const userVote = userVotes[voteKey];
    const maxDepth = 3;
    const actualDepth = Math.min(depth, maxDepth);

    return (
      <div key={reply.id} className={`reply-item depth-${actualDepth}`}>
        <div className="reply-content">
          <div className="reply-header">
            <div className="d-flex align-items-center">
              <img 
                src={reply.author.avatar} 
                alt={reply.author.name}
                className="reply-avatar"
              />
              <div className="reply-author-info">
                <div className="d-flex align-items-center gap-2">
                  <span className="reply-author-name">{reply.author.name}</span>
                  {getRoleBadge(reply.author.role)}
                  <span className="reply-reputation">({reply.author.reputation})</span>
                </div>
                <div className="reply-timestamp">
                  <FaClock className="me-1" />
                  {getTimeAgo(reply.createdAt)}
                  {reply.updatedAt !== reply.createdAt && (
                    <span className="text-muted ms-2">(edited)</span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="reply-actions">
              <Dropdown>
                <Dropdown.Toggle variant="link" size="sm">
                  •••
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => {
                    setReplyingTo(reply);
                    setShowReplyModal(true);
                  }}>
                    <FaReply className="me-2" />Reply
                  </Dropdown.Item>
                  <Dropdown.Item>
                    <FaQuoteLeft className="me-2" />Quote
                  </Dropdown.Item>
                  <Dropdown.Item>
                    <FaFlag className="me-2" />Report
                  </Dropdown.Item>
                  <Dropdown.Item>
                    <FaEdit className="me-2" />Edit
                  </Dropdown.Item>
                  <Dropdown.Item className="text-danger">
                    <FaTrash className="me-2" />Delete
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
          
          <div className="reply-body">
            <div className="reply-text" dangerouslySetInnerHTML={{ __html: reply.content.replace(/\n/g, '<br>') }} />
          </div>
          
          <div className="reply-footer">
            <div className="reply-vote-actions">
              <Button
                variant="link"
                size="sm"
                className={`vote-btn ${userVote === 'like' ? 'voted' : ''}`}
                onClick={() => handleVote('like', reply.id, 'reply')}
              >
                <FaThumbsUp className="me-1" />
                {reply.likes}
              </Button>
              <Button
                variant="link"
                size="sm"
                className={`vote-btn ${userVote === 'dislike' ? 'voted' : ''}`}
                onClick={() => handleVote('dislike', reply.id, 'reply')}
              >
                <FaThumbsDown className="me-1" />
                {reply.dislikes}
              </Button>
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setReplyingTo(reply);
                  setShowReplyModal(true);
                }}
              >
                <FaReply className="me-1" />
                Reply
              </Button>
            </div>
          </div>
        </div>
        
        {reply.children && reply.children.length > 0 && (
          <div className="reply-children">
            {reply.children.map(childReply => renderReply(childReply, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <Container fluid className="discussion-detail">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  if (!discussion) {
    return (
      <Container fluid className="discussion-detail">
        <div className="text-center py-5">
          <h4>Discussion not found</h4>
          <Link to="/discussions" className="btn btn-primary">
            <FaArrowLeft className="me-2" />Back to Discussions
          </Link>
        </div>
      </Container>
    );
  }

  const discussionVoteKey = `discussion-${discussion.id}`;
  const userDiscussionVote = userVotes[discussionVoteKey];
  const replyTree = buildReplyTree(sortedReplies);

  return (
    <Container fluid className="discussion-detail">
      <Row className="mb-4">
        <Col>
          <Breadcrumb>
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/discussions' }}>
              Discussions
            </Breadcrumb.Item>
            <Breadcrumb.Item active>
              {discussion.title}
            </Breadcrumb.Item>
          </Breadcrumb>
        </Col>
      </Row>

      <Row>
        <Col lg={9}>
          {/* Main Discussion */}
          <Card className="discussion-card mb-4">
            <Card.Header>
              <div className="d-flex justify-content-between align-items-start">
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center mb-2">
                    {discussion.isPinned && (
                      <FaThumbtack className="text-warning me-2" title="Pinned" />
                    )}
                    {discussion.isLocked && (
                      <FaLock className="text-danger me-2" title="Locked" />
                    )}
                    <h3 className="discussion-title mb-0">{discussion.title}</h3>
                  </div>
                  
                  <div className="discussion-meta">
                    <div className="d-flex align-items-center">
                      <img 
                        src={discussion.author.avatar} 
                        alt={discussion.author.name}
                        className="author-avatar me-2"
                      />
                      <div>
                        <div className="d-flex align-items-center gap-2">
                          <span className="author-name">{discussion.author.name}</span>
                          {getRoleBadge(discussion.author.role)}
                          <span className="author-reputation">({discussion.author.reputation})</span>
                        </div>
                        <div className="discussion-timestamp">
                          <FaClock className="me-1" />
                          {getTimeAgo(discussion.createdAt)}
                          <span className="ms-3">
                            <FaEye className="me-1" />
                            {discussion.views} views
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="discussion-actions">
                  <Button
                    variant="link"
                    size="sm"
                    className={`bookmark-btn ${bookmarked ? 'bookmarked' : ''}`}
                    onClick={toggleBookmark}
                  >
                    <FaBookmark />
                  </Button>
                  <Button variant="link" size="sm">
                    <FaShare />
                  </Button>
                  <Dropdown>
                    <Dropdown.Toggle variant="link" size="sm">
                      •••
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                      <Dropdown.Item>
                        <FaFlag className="me-2" />Report
                      </Dropdown.Item>
                      <Dropdown.Item>
                        <FaEdit className="me-2" />Edit
                      </Dropdown.Item>
                      <Dropdown.Item className="text-danger">
                        <FaTrash className="me-2" />Delete
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                </div>
              </div>
            </Card.Header>
            
            <Card.Body>
              <div className="discussion-content">
                <div className="discussion-text" dangerouslySetInnerHTML={{ __html: discussion.content.replace(/\n/g, '<br>') }} />
              </div>
              
              <div className="discussion-tags mt-3">
                {discussion.tags.map(tag => (
                  <Badge key={tag} bg="light" text="dark" className="tag-badge me-2">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </Card.Body>
            
            <Card.Footer>
              <div className="d-flex justify-content-between align-items-center">
                <div className="discussion-vote-actions">
                  <Button
                    variant="link"
                    className={`vote-btn ${userDiscussionVote === 'like' ? 'voted' : ''}`}
                    onClick={() => handleVote('like', discussion.id)}
                  >
                    <FaThumbsUp className="me-1" />
                    {discussion.likes}
                  </Button>
                  <Button
                    variant="link"
                    className={`vote-btn ${userDiscussionVote === 'dislike' ? 'voted' : ''}`}
                    onClick={() => handleVote('dislike', discussion.id)}
                  >
                    <FaThumbsDown className="me-1" />
                    {discussion.dislikes}
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => setShowReplyModal(true)}
                    disabled={discussion.isLocked}
                  >
                    <FaReply className="me-1" />
                    Reply
                  </Button>
                </div>
                
                <Badge 
                  style={{ backgroundColor: discussion.category.color }}
                  className="category-badge"
                >
                  {discussion.category.name}
                </Badge>
              </div>
            </Card.Footer>
          </Card>

          {/* Replies Section */}
          <Card className="replies-card">
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <FaComments className="me-2" />
                  Replies ({replies.length})
                </h5>
                <div className="d-flex align-items-center gap-3">
                  <Form.Select 
                    size="sm" 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{ width: 'auto' }}
                  >
                    <option value="oldest">Oldest First</option>
                    <option value="newest">Newest First</option>
                    <option value="most-liked">Most Liked</option>
                  </Form.Select>
                  <Button 
                    variant="primary" 
                    size="sm"
                    onClick={() => setShowReplyModal(true)}
                    disabled={discussion.isLocked}
                  >
                    <FaReply className="me-1" />
                    Add Reply
                  </Button>
                </div>
              </div>
            </Card.Header>
            
            <Card.Body className="p-0">
              {replyTree.length > 0 ? (
                <div className="replies-list">
                  {replyTree.map(reply => renderReply(reply))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <FaComments size={48} className="text-muted mb-3" />
                  <h6 className="text-muted">No replies yet</h6>
                  <p className="text-muted">Be the first to reply to this discussion!</p>
                  <Button 
                    variant="primary" 
                    onClick={() => setShowReplyModal(true)}
                    disabled={discussion.isLocked}
                  >
                    <FaReply className="me-2" />Add Reply
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={3}>
          {/* Author Info */}
          <Card className="author-card mb-3">
            <Card.Header>
              <h6>Discussion Author</h6>
            </Card.Header>
            <Card.Body className="text-center">
              <img 
                src={discussion.author.avatar} 
                alt={discussion.author.name}
                className="author-profile-avatar mb-3"
              />
              <h6>{discussion.author.name}</h6>
              {getRoleBadge(discussion.author.role)}
              <div className="author-stats mt-3">
                <div className="stat-item">
                  <strong>{discussion.author.reputation}</strong>
                  <small className="d-block text-muted">Reputation</small>
                </div>
                <div className="stat-item">
                  <strong>{discussion.author.postsCount}</strong>
                  <small className="d-block text-muted">Posts</small>
                </div>
                <div className="stat-item">
                  <strong>{new Date(discussion.author.joinDate).getFullYear()}</strong>
                  <small className="d-block text-muted">Member Since</small>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Related Discussions */}
          <Card>
            <Card.Header>
              <h6>Related Discussions</h6>
            </Card.Header>
            <Card.Body>
              <div className="related-discussions">
                <div className="related-item">
                  <Link to="/discussion/2" className="related-title">
                    Redux vs Context API: When to use what?
                  </Link>
                  <small className="text-muted d-block">12 replies • 2 days ago</small>
                </div>
                <div className="related-item">
                  <Link to="/discussion/3" className="related-title">
                    Performance optimization in React apps
                  </Link>
                  <small className="text-muted d-block">8 replies • 1 week ago</small>
                </div>
                <div className="related-item">
                  <Link to="/discussion/4" className="related-title">
                    Best practices for component architecture
                  </Link>
                  <small className="text-muted d-block">15 replies • 3 days ago</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Reply Modal */}
      <Modal show={showReplyModal} onHide={() => {
        setShowReplyModal(false);
        setReplyingTo(null);
      }} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {replyingTo ? `Reply to ${replyingTo.author.name}` : 'Add Reply'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {replyingTo && (
            <Alert variant="light" className="mb-3">
              <strong>Replying to:</strong>
              <div className="mt-2 p-2 bg-light rounded">
                <small>{replyingTo.content.substring(0, 200)}...</small>
              </div>
            </Alert>
          )}
          
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Your Reply</Form.Label>
              <Form.Control
                as="textarea"
                rows={6}
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write your reply here..."
              />
            </Form.Group>
            
            <div className="editor-toolbar mb-2">
              <Button variant="outline-secondary" size="sm">
                <FaBold />
              </Button>
              <Button variant="outline-secondary" size="sm">
                <FaItalic />
              </Button>
              <Button variant="outline-secondary" size="sm">
                <FaListUl />
              </Button>
              <Button variant="outline-secondary" size="sm">
                <FaCode />
              </Button>
              <Button variant="outline-secondary" size="sm">
                <FaLink />
              </Button>
              <Button variant="outline-secondary" size="sm">
                <FaImage />
              </Button>
              <Button variant="outline-secondary" size="sm">
                <FaSmile />
              </Button>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => {
            setShowReplyModal(false);
            setReplyingTo(null);
          }}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleReply}>
            <FaReply className="me-2" />Post Reply
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default DiscussionDetailPage;