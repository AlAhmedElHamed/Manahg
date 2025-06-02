import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Button, 
  Form, InputGroup, Badge, Spinner,
  Alert, Tabs, Tab, Dropdown
} from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import DiscussionList from './DiscussionList';
import NewDiscussionModal from './NewDiscussionModal';
import './DiscussionForum.css';

/**
 * Discussion Forum Component
 * 
 * Main component for course discussion forums
 */
const DiscussionForum = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  // State for discussions
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for pagination
  const [pagination, setPagination] = useState({
    totalCount: 0,
    totalPages: 0,
    currentPage: 1,
    hasNextPage: false,
    hasPrevPage: false
  });
  
  // State for filters and sorting
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('latest');
  
  // State for new discussion modal
  const [showNewDiscussionModal, setShowNewDiscussionModal] = useState(false);
  
  // State for course info
  const [course, setCourse] = useState(null);
  
  // Fetch discussions
  useEffect(() => {
    const fetchDiscussions = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Build query parameters
        const params = new URLSearchParams();
        params.append('page', pagination.currentPage);
        params.append('limit', 10);
        
        // Add filter if not 'all'
        if (activeTab !== 'all') {
          params.append('filter', activeTab);
        }
        
        // Add sort option
        params.append('sort', sortOption);
        
        // Add search query if present
        if (searchQuery) {
          params.append('search', searchQuery);
        }
        
        // Fetch discussions
        const response = await axios.get(`/api/courses/${courseId}/discussions?${params.toString()}`);
        
        setDiscussions(response.data.discussions);
        setPagination(response.data.pagination);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching discussions:', err);
        setError(err.response?.data?.message || 'Failed to fetch discussions');
        setLoading(false);
      }
    };
    
    if (courseId) {
      fetchDiscussions();
    }
  }, [courseId, pagination.currentPage, activeTab, sortOption, searchQuery]);
  
  // Fetch course info
  useEffect(() => {
    const fetchCourseInfo = async () => {
      try {
        const response = await axios.get(`/api/courses/${courseId}`);
        setCourse(response.data);
      } catch (err) {
        console.error('Error fetching course info:', err);
      }
    };
    
    if (courseId) {
      fetchCourseInfo();
    }
  }, [courseId]);
  
  // Handle page change
  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
    window.scrollTo(0, 0);
  };
  
  // Handle search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };
  
  // Handle discussion created
  const handleDiscussionCreated = (newDiscussion) => {
    // Refresh discussions
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    setActiveTab('all');
    
    // Close modal
    setShowNewDiscussionModal(false);
  };
  
  // Check if user can create discussions
  const canCreateDiscussion = () => {
    if (!currentUser) return false;
    
    // Students, instructors, and admins can create discussions
    return currentUser.roles.some(role => ['student', 'instructor', 'admin'].includes(role));
  };
  
  // Check if user can create announcements
  const canCreateAnnouncement = () => {
    if (!currentUser) return false;
    
    // Only instructors and admins can create announcements
    return currentUser.roles.some(role => ['instructor', 'admin'].includes(role));
  };
  
  return (
    <Container className="discussion-forum py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1>Discussion Forum</h1>
          {course && <h5 className="text-muted">{course.title}</h5>}
        </div>
        
        <div>
          {canCreateDiscussion() && (
            <Dropdown>
              <Dropdown.Toggle variant="primary" id="dropdown-new-discussion">
                <i className="fas fa-plus me-2"></i>
                New
              </Dropdown.Toggle>
              
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => setShowNewDiscussionModal(true)}>
                  <i className="fas fa-comments me-2"></i>
                  Discussion
                </Dropdown.Item>
                
                {canCreateAnnouncement() && (
                  <Dropdown.Item 
                    onClick={() => {
                      setShowNewDiscussionModal(true);
                      // Set announcement flag in modal
                    }}
                  >
                    <i className="fas fa-bullhorn me-2"></i>
                    Announcement
                  </Dropdown.Item>
                )}
              </Dropdown.Menu>
            </Dropdown>
          )}
        </div>
      </div>
      
      <Row>
        <Col lg={3} className="mb-4">
          <Card className="filter-card">
            <Card.Header>
              <h5 className="mb-0">Search & Filters</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSearchSubmit}>
                <Form.Group className="mb-3">
                  <InputGroup>
                    <Form.Control
                      type="text"
                      placeholder="Search discussions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Button type="submit" variant="primary">
                      <i className="fas fa-search"></i>
                    </Button>
                  </InputGroup>
                </Form.Group>
              </Form>
              
              <div className="mb-3">
                <h6>Sort By</h6>
                <div className="sort-options">
                  <Form.Check
                    type="radio"
                    id="sort-latest"
                    label="Latest"
                    name="sortOption"
                    checked={sortOption === 'latest'}
                    onChange={() => setSortOption('latest')}
                  />
                  <Form.Check
                    type="radio"
                    id="sort-activity"
                    label="Recent Activity"
                    name="sortOption"
                    checked={sortOption === 'activity'}
                    onChange={() => setSortOption('activity')}
                  />
                  <Form.Check
                    type="radio"
                    id="sort-popular"
                    label="Most Viewed"
                    name="sortOption"
                    checked={sortOption === 'popular'}
                    onChange={() => setSortOption('popular')}
                  />
                </div>
              </div>
              
              {course && (
                <div className="course-info">
                  <h6>About This Course</h6>
                  <p className="course-description">{course.shortDescription}</p>
                  <div className="instructor-info">
                    <small>Instructor: {course.instructorName}</small>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={9}>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => {
              setActiveTab(k);
              setPagination(prev => ({ ...prev, currentPage: 1 }));
            }}
            className="mb-4"
          >
            <Tab eventKey="all" title="All Discussions">
              {error && <Alert variant="danger">{error}</Alert>}
              
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-3">Loading discussions...</p>
                </div>
              ) : (
                <DiscussionList
                  discussions={discussions}
                  pagination={pagination}
                  onPageChange={handlePageChange}
                  courseId={courseId}
                />
              )}
            </Tab>
            
            <Tab eventKey="announcements" title="Announcements">
              {error && <Alert variant="danger">{error}</Alert>}
              
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-3">Loading announcements...</p>
                </div>
              ) : (
                <DiscussionList
                  discussions={discussions}
                  pagination={pagination}
                  onPageChange={handlePageChange}
                  courseId={courseId}
                />
              )}
            </Tab>
            
            <Tab eventKey="pinned" title="Pinned">
              {error && <Alert variant="danger">{error}</Alert>}
              
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-3">Loading pinned discussions...</p>
                </div>
              ) : (
                <DiscussionList
                  discussions={discussions}
                  pagination={pagination}
                  onPageChange={handlePageChange}
                  courseId={courseId}
                />
              )}
            </Tab>
          </Tabs>
        </Col>
      </Row>
      
      {/* New Discussion Modal */}
      <NewDiscussionModal
        show={showNewDiscussionModal}
        onHide={() => setShowNewDiscussionModal(false)}
        courseId={courseId}
        onDiscussionCreated={handleDiscussionCreated}
      />
    </Container>
  );
};

export default DiscussionForum;
