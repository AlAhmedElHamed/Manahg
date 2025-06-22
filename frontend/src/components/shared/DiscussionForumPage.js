import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Modal, Alert, InputGroup, Dropdown, Pagination, Tab, Tabs } from 'react-bootstrap';
import { FaComments, FaPlus, FaSearch, FaFilter, FaSort, FaEye, FaReply, FaThumbsUp, FaThumbsDown, FaBookmark, FaFlag, FaEdit, FaTrash, FaUsers, FaClock, FaFire, FaTags, FaChevronRight, FaThumbtack, FaStar } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './DiscussionForumPage.css';

const DiscussionForumPage = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [discussions, setDiscussions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showNewDiscussionModal, setShowNewDiscussionModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const [newDiscussion, setNewDiscussion] = useState({
    title: '',
    content: '',
    category: '',
    tags: [],
    isPinned: false
  });
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    color: '#007bff',
    icon: 'comments'
  });
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 10;

  // Mock data for demonstration
  const mockCategories = [
    {
      id: 'general',
      name: 'General Discussion',
      description: 'General topics and announcements',
      color: '#007bff',
      icon: 'comments',
      discussionCount: 45,
      lastActivity: '2024-01-15T14:30:00Z'
    },
    {
      id: 'technical',
      name: 'Technical Support',
      description: 'Get help with technical issues',
      color: '#dc3545',
      icon: 'cog',
      discussionCount: 32,
      lastActivity: '2024-01-15T13:45:00Z'
    },
    {
      id: 'course-content',
      name: 'Course Content',
      description: 'Discuss course materials and assignments',
      color: '#28a745',
      icon: 'book',
      discussionCount: 78,
      lastActivity: '2024-01-15T15:20:00Z'
    },
    {
      id: 'feedback',
      name: 'Feedback & Suggestions',
      description: 'Share your feedback and suggestions',
      color: '#ffc107',
      icon: 'lightbulb',
      discussionCount: 23,
      lastActivity: '2024-01-15T12:10:00Z'
    },
    {
      id: 'networking',
      name: 'Student Networking',
      description: 'Connect with fellow students',
      color: '#17a2b8',
      icon: 'users',
      discussionCount: 56,
      lastActivity: '2024-01-15T16:00:00Z'
    }
  ];

  const mockDiscussions = [
    {
      id: 'disc-001',
      title: 'Welcome to the React Advanced Course!',
      content: 'Welcome everyone! This is our main discussion forum where you can ask questions, share insights, and connect with fellow students.',
      author: {
        id: 'user-001',
        name: 'John Instructor',
        avatar: '/api/placeholder/40/40',
        role: 'instructor',
        reputation: 1250
      },
      category: 'general',
      tags: ['welcome', 'introduction', 'react'],
      isPinned: true,
      isLocked: false,
      createdAt: '2024-01-10T09:00:00Z',
      updatedAt: '2024-01-15T14:30:00Z',
      views: 234,
      replies: 18,
      likes: 45,
      dislikes: 2,
      isBookmarked: false,
      lastReply: {
        author: 'Sarah Student',
        timestamp: '2024-01-15T14:30:00Z'
      }
    },
    {
      id: 'disc-002',
      title: 'How to handle state management in large React applications?',
      content: 'I\'m working on a large React project and struggling with state management. What are the best practices for managing complex state across multiple components?',
      author: {
        id: 'user-002',
        name: 'Alice Developer',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 320
      },
      category: 'technical',
      tags: ['react', 'state-management', 'redux', 'context'],
      isPinned: false,
      isLocked: false,
      createdAt: '2024-01-14T16:45:00Z',
      updatedAt: '2024-01-15T13:45:00Z',
      views: 156,
      replies: 12,
      likes: 28,
      dislikes: 1,
      isBookmarked: true,
      lastReply: {
        author: 'Mike Expert',
        timestamp: '2024-01-15T13:45:00Z'
      }
    },
    {
      id: 'disc-003',
      title: 'Assignment 3: Component Lifecycle - Discussion',
      content: 'Let\'s discuss Assignment 3 about React component lifecycle. Share your approaches and ask questions here.',
      author: {
        id: 'user-003',
        name: 'Teaching Assistant',
        avatar: '/api/placeholder/40/40',
        role: 'ta',
        reputation: 890
      },
      category: 'course-content',
      tags: ['assignment', 'lifecycle', 'components'],
      isPinned: false,
      isLocked: false,
      createdAt: '2024-01-13T10:20:00Z',
      updatedAt: '2024-01-15T15:20:00Z',
      views: 89,
      replies: 7,
      likes: 15,
      dislikes: 0,
      isBookmarked: false,
      lastReply: {
        author: 'Emma Student',
        timestamp: '2024-01-15T15:20:00Z'
      }
    },
    {
      id: 'disc-004',
      title: 'Course platform feedback - Mobile responsiveness',
      content: 'I\'ve noticed some issues with the mobile version of the platform. The video player doesn\'t work well on smaller screens.',
      author: {
        id: 'user-004',
        name: 'Bob Student',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 150
      },
      category: 'feedback',
      tags: ['mobile', 'ui', 'video-player'],
      isPinned: false,
      isLocked: false,
      createdAt: '2024-01-12T14:15:00Z',
      updatedAt: '2024-01-15T12:10:00Z',
      views: 67,
      replies: 4,
      likes: 8,
      dislikes: 0,
      isBookmarked: false,
      lastReply: {
        author: 'Support Team',
        timestamp: '2024-01-15T12:10:00Z'
      }
    },
    {
      id: 'disc-005',
      title: 'Study group for React certification exam',
      content: 'Anyone interested in forming a study group for the React certification exam? We could meet weekly to review topics and practice together.',
      author: {
        id: 'user-005',
        name: 'Carol Student',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 280
      },
      category: 'networking',
      tags: ['study-group', 'certification', 'collaboration'],
      isPinned: false,
      isLocked: false,
      createdAt: '2024-01-11T11:30:00Z',
      updatedAt: '2024-01-15T16:00:00Z',
      views: 123,
      replies: 9,
      likes: 22,
      dislikes: 0,
      isBookmarked: true,
      lastReply: {
        author: 'David Student',
        timestamp: '2024-01-15T16:00:00Z'
      }
    }
  ];

  useEffect(() => {
    // Simulate API calls
    setCategories(mockCategories);
    setDiscussions(mockDiscussions);
  }, []);

  const handleCreateDiscussion = () => {
    if (!newDiscussion.title || !newDiscussion.content || !newDiscussion.category) {
      alert('Please fill in all required fields');
      return;
    }

    const discussion = {
      id: `disc-${Date.now()}`,
      ...newDiscussion,
      author: {
        id: 'current-user',
        name: 'Current User',
        avatar: '/api/placeholder/40/40',
        role: 'student',
        reputation: 100
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0,
      replies: 0,
      likes: 0,
      dislikes: 0,
      isBookmarked: false,
      lastReply: null
    };

    setDiscussions([discussion, ...discussions]);
    setNewDiscussion({
      title: '',
      content: '',
      category: '',
      tags: [],
      isPinned: false
    });
    setShowNewDiscussionModal(false);
  };

  const handleCreateCategory = () => {
    if (!newCategory.name || !newCategory.description) {
      alert('Please fill in all required fields');
      return;
    }

    const category = {
      id: `cat-${Date.now()}`,
      ...newCategory,
      discussionCount: 0,
      lastActivity: new Date().toISOString()
    };

    setCategories([...categories, category]);
    setNewCategory({
      name: '',
      description: '',
      color: '#007bff',
      icon: 'comments'
    });
    setShowCategoryModal(false);
  };

  const toggleBookmark = (discussionId) => {
    setDiscussions(discussions.map(disc => 
      disc.id === discussionId 
        ? { ...disc, isBookmarked: !disc.isBookmarked }
        : disc
    ));
  };

  const toggleLike = (discussionId) => {
    setDiscussions(discussions.map(disc => 
      disc.id === discussionId 
        ? { ...disc, likes: disc.likes + 1 }
        : disc
    ));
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

  const filteredDiscussions = discussions.filter(discussion => {
    const matchesSearch = discussion.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         discussion.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         discussion.author.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || discussion.category === selectedCategory;
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'pinned' && discussion.isPinned) ||
                      (activeTab === 'bookmarked' && discussion.isBookmarked) ||
                      (activeTab === 'trending' && discussion.likes > 20);
    
    return matchesSearch && matchesCategory && matchesTab;
  });

  const sortedDiscussions = [...filteredDiscussions].sort((a, b) => {
    switch (sortBy) {
      case 'latest':
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'most-replies':
        return b.replies - a.replies;
      case 'most-likes':
        return b.likes - a.likes;
      case 'most-views':
        return b.views - a.views;
      default:
        return 0;
    }
  });

  const paginatedDiscussions = sortedDiscussions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(sortedDiscussions.length / itemsPerPage);

  return (
    <Container fluid className="discussion-forum">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1">
                <FaComments className="me-2 text-primary" />
                Discussion Forum
              </h2>
              <p className="text-muted">Connect, discuss, and learn together</p>
            </div>
            <div className="d-flex gap-2">
              <Button variant="outline-primary" onClick={() => setShowCategoryModal(true)}>
                <FaTags className="me-2" />Manage Categories
              </Button>
              <Button variant="primary" onClick={() => setShowNewDiscussionModal(true)}>
                <FaPlus className="me-2" />New Discussion
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      <Row>
        <Col lg={3} className="mb-4">
          <Card className="categories-card">
            <Card.Header>
              <h5>Categories</h5>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="category-list">
                <div 
                  className={`category-item ${selectedCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedCategory('all')}
                >
                  <div className="category-icon" style={{ backgroundColor: '#6c757d' }}>
                    <FaComments />
                  </div>
                  <div className="category-info">
                    <h6>All Categories</h6>
                    <small>{discussions.length} discussions</small>
                  </div>
                </div>
                
                {categories.map(category => (
                  <div 
                    key={category.id}
                    className={`category-item ${selectedCategory === category.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    <div className="category-icon" style={{ backgroundColor: category.color }}>
                      <FaComments />
                    </div>
                    <div className="category-info">
                      <h6>{category.name}</h6>
                      <small>{category.discussionCount} discussions</small>
                    </div>
                    <FaChevronRight className="category-arrow" />
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>

          <Card className="mt-3">
            <Card.Header>
              <h6>Forum Stats</h6>
            </Card.Header>
            <Card.Body>
              <div className="stat-item">
                <FaComments className="stat-icon text-primary" />
                <div>
                  <div className="stat-value">{discussions.length}</div>
                  <div className="stat-label">Total Discussions</div>
                </div>
              </div>
              <div className="stat-item">
                <FaUsers className="stat-icon text-success" />
                <div>
                  <div className="stat-value">156</div>
                  <div className="stat-label">Active Members</div>
                </div>
              </div>
              <div className="stat-item">
                <FaReply className="stat-icon text-info" />
                <div>
                  <div className="stat-value">{discussions.reduce((sum, d) => sum + d.replies, 0)}</div>
                  <div className="stat-label">Total Replies</div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={9}>
          <Card>
            <Card.Header>
              <Row className="align-items-center">
                <Col md={6}>
                  <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="forum-tabs">
                    <Tab eventKey="all" title="All" />
                    <Tab eventKey="pinned" title="Pinned" />
                    <Tab eventKey="trending" title="Trending" />
                    <Tab eventKey="bookmarked" title="Bookmarked" />
                  </Tabs>
                </Col>
                <Col md={6}>
                  <Row>
                    <Col md={6}>
                      <InputGroup size="sm">
                        <InputGroup.Text>
                          <FaSearch />
                        </InputGroup.Text>
                        <Form.Control
                          type="text"
                          placeholder="Search discussions..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </InputGroup>
                    </Col>
                    <Col md={6}>
                      <Form.Select 
                        size="sm" 
                        value={sortBy} 
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="latest">Latest Activity</option>
                        <option value="oldest">Oldest First</option>
                        <option value="most-replies">Most Replies</option>
                        <option value="most-likes">Most Likes</option>
                        <option value="most-views">Most Views</option>
                      </Form.Select>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Card.Header>
            <Card.Body className="p-0">
              {paginatedDiscussions.length > 0 ? (
                <div className="discussion-list">
                  {paginatedDiscussions.map(discussion => (
                    <div key={discussion.id} className="discussion-item">
                      <div className="discussion-content">
                        <div className="discussion-header">
                          <div className="d-flex align-items-center">
                            {discussion.isPinned && (
                              <FaThumbtack className="text-warning me-2" title="Pinned" />
                            )}
                            <Link to={`/discussion/${discussion.id}`} className="discussion-title">
                              {discussion.title}
                            </Link>
                          </div>
                          <div className="discussion-actions">
                            <Button
                              variant="link"
                              size="sm"
                              className={`bookmark-btn ${discussion.isBookmarked ? 'bookmarked' : ''}`}
                              onClick={() => toggleBookmark(discussion.id)}
                            >
                              <FaBookmark />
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
                        
                        <div className="discussion-meta">
                          <div className="d-flex align-items-center">
                            <img 
                              src={discussion.author.avatar} 
                              alt={discussion.author.name}
                              className="author-avatar"
                            />
                            <div className="author-info">
                              <span className="author-name">{discussion.author.name}</span>
                              {getRoleBadge(discussion.author.role)}
                              <div className="discussion-timestamp">
                                <FaClock className="me-1" />
                                {getTimeAgo(discussion.createdAt)}
                                {discussion.lastReply && (
                                  <span className="ms-2">
                                    • Last reply by {discussion.lastReply.author} {getTimeAgo(discussion.lastReply.timestamp)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="discussion-tags">
                            {discussion.tags.map(tag => (
                              <Badge key={tag} bg="light" text="dark" className="tag-badge">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div className="discussion-preview">
                          {discussion.content.substring(0, 200)}...
                        </div>
                      </div>
                      
                      <div className="discussion-stats">
                        <div className="stat-group">
                          <div className="stat">
                            <FaEye className="stat-icon" />
                            <span>{discussion.views}</span>
                          </div>
                          <div className="stat">
                            <FaReply className="stat-icon" />
                            <span>{discussion.replies}</span>
                          </div>
                          <div className="stat">
                            <Button
                              variant="link"
                              size="sm"
                              className="like-btn"
                              onClick={() => toggleLike(discussion.id)}
                            >
                              <FaThumbsUp className="stat-icon" />
                              <span>{discussion.likes}</span>
                            </Button>
                          </div>
                        </div>
                        
                        <div className="category-badge">
                          <Badge 
                            style={{ 
                              backgroundColor: categories.find(c => c.id === discussion.category)?.color || '#6c757d' 
                            }}
                          >
                            {categories.find(c => c.id === discussion.category)?.name || 'General'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <FaComments size={64} className="text-muted mb-3" />
                  <h5 className="text-muted">No discussions found</h5>
                  <p className="text-muted">Be the first to start a discussion!</p>
                  <Button variant="primary" onClick={() => setShowNewDiscussionModal(true)}>
                    <FaPlus className="me-2" />Start Discussion
                  </Button>
                </div>
              )}
            </Card.Body>
            
            {totalPages > 1 && (
              <Card.Footer>
                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-muted">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedDiscussions.length)} of {sortedDiscussions.length} discussions
                  </small>
                  <Pagination size="sm" className="mb-0">
                    <Pagination.Prev 
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                    />
                    {[...Array(totalPages)].map((_, index) => (
                      <Pagination.Item
                        key={index + 1}
                        active={index + 1 === currentPage}
                        onClick={() => setCurrentPage(index + 1)}
                      >
                        {index + 1}
                      </Pagination.Item>
                    ))}
                    <Pagination.Next 
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                    />
                  </Pagination>
                </div>
              </Card.Footer>
            )}
          </Card>
        </Col>
      </Row>

      {/* New Discussion Modal */}
      <Modal show={showNewDiscussionModal} onHide={() => setShowNewDiscussionModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Start New Discussion</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title *</Form.Label>
              <Form.Control
                type="text"
                value={newDiscussion.title}
                onChange={(e) => setNewDiscussion({...newDiscussion, title: e.target.value})}
                placeholder="Enter discussion title"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Category *</Form.Label>
              <Form.Select
                value={newDiscussion.category}
                onChange={(e) => setNewDiscussion({...newDiscussion, category: e.target.value})}
              >
                <option value="">Select a category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Content *</Form.Label>
              <Form.Control
                as="textarea"
                rows={6}
                value={newDiscussion.content}
                onChange={(e) => setNewDiscussion({...newDiscussion, content: e.target.value})}
                placeholder="Write your discussion content here..."
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Tags</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter tags separated by commas (e.g., react, javascript, help)"
                onChange={(e) => {
                  const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
                  setNewDiscussion({...newDiscussion, tags});
                }}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                id="pin-discussion"
                label="Pin this discussion"
                checked={newDiscussion.isPinned}
                onChange={(e) => setNewDiscussion({...newDiscussion, isPinned: e.target.checked})}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowNewDiscussionModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreateDiscussion}>
            <FaPlus className="me-2" />Create Discussion
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Category Management Modal */}
      <Modal show={showCategoryModal} onHide={() => setShowCategoryModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Manage Categories</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-4">
            <h6>Create New Category</h6>
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Name *</Form.Label>
                    <Form.Control
                      type="text"
                      value={newCategory.name}
                      onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                      placeholder="Category name"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Color</Form.Label>
                    <Form.Control
                      type="color"
                      value={newCategory.color}
                      onChange={(e) => setNewCategory({...newCategory, color: e.target.value})}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label>Description *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                  placeholder="Category description"
                />
              </Form.Group>
              <Button variant="primary" onClick={handleCreateCategory}>
                <FaPlus className="me-2" />Create Category
              </Button>
            </Form>
          </div>
          
          <hr />
          
          <div>
            <h6>Existing Categories</h6>
            <div className="category-management-list">
              {categories.map(category => (
                <div key={category.id} className="category-management-item">
                  <div className="d-flex align-items-center">
                    <div 
                      className="category-color-indicator"
                      style={{ backgroundColor: category.color }}
                    ></div>
                    <div className="flex-grow-1">
                      <h6 className="mb-1">{category.name}</h6>
                      <p className="text-muted mb-0">{category.description}</p>
                      <small className="text-muted">{category.discussionCount} discussions</small>
                    </div>
                    <div className="d-flex gap-2">
                      <Button variant="outline-primary" size="sm">
                        <FaEdit />Edit
                      </Button>
                      <Button variant="outline-danger" size="sm">
                        <FaTrash />Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCategoryModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default DiscussionForumPage;