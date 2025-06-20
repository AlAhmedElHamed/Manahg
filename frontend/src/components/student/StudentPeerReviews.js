import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Tabs, Tab, Badge } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, 
  faFilter, 
  faUserFriends, 
  faStar, 
  faFileAlt,
  faCalendarAlt,
  faSort,
  faEye,
  faChevronDown,
  faChevronUp,
  faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './StudentPeerReviews.css';

/**
 * StudentPeerReviews component
 * 
 * Displays all peer reviews received by the student for their submitted work
 * and reviews they have submitted for others
 * 
 * @component
 * @returns {JSX.Element} The rendered StudentPeerReviews component
 */
const StudentPeerReviews = () => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('received');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [courseFilter, setCourseFilter] = useState('all');
  const [receivedReviews, setReceivedReviews] = useState([]);
  const [submittedReviews, setSubmittedReviews] = useState([]);
  const [courses, setCourses] = useState([]);
  const [expandedReviews, setExpandedReviews] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  // In a real application, this would fetch data from an API
  useEffect(() => {
    // Simulate API call
    const fetchData = async () => {
      try {
        // In a real app, these would be API calls
        // const coursesResponse = await api.getCourses();
        // const receivedResponse = await api.getReceivedPeerReviews();
        // const submittedResponse = await api.getSubmittedPeerReviews();
        
        // setCourses(coursesResponse.data);
        // setReceivedReviews(receivedResponse.data);
        // setSubmittedReviews(submittedResponse.data);
        
        // For now, just set empty arrays
        setCourses([]);
        setReceivedReviews([]);
        setSubmittedReviews([]);
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching peer reviews:', error);
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const handleCourseChange = (e) => {
    setCourseFilter(e.target.value);
  };

  const toggleReviewExpand = (reviewId) => {
    setExpandedReviews({
      ...expandedReviews,
      [reviewId]: !expandedReviews[reviewId]
    });
  };

  // Function to render star ratings
  const renderStarRating = (rating) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <FontAwesomeIcon 
            key={star} 
            icon={faStar} 
            className={star <= rating ? 'star active' : 'star'} 
          />
        ))}
      </div>
    );
  };

  // Function to render review cards
  const renderReviewCard = (review) => {
    const isExpanded = expandedReviews[review.id] || false;
    
    return (
      <Card key={review.id} className="review-card">
        <div className="review-header">
          <div>
            <h5 className="review-title">{review.assignmentTitle}</h5>
            <div className="review-meta">
              <div className="review-meta-item">
                <FontAwesomeIcon icon={faFileAlt} className="meta-icon" />
                <span>{review.courseName}</span>
              </div>
              <div className="review-meta-item">
                <FontAwesomeIcon icon={faCalendarAlt} className="meta-icon" />
                <span>{review.date}</span>
              </div>
            </div>
          </div>
          <div className="review-rating">
            <FontAwesomeIcon icon={faStar} className="rating-icon" />
            <span>{review.overallRating}</span>
          </div>
        </div>
        
        {isExpanded && (
          <div className="review-body">
            <div className="ratings-breakdown">
              {review.ratings && Object.entries(review.ratings).map(([key, value]) => (
                <div key={key} className="rating-item">
                  <div className="rating-label">{key}</div>
                  <div className="rating-value">{value}</div>
                  {renderStarRating(value)}
                </div>
              ))}
            </div>
            
            {review.strengths && (
              <div className="review-section">
                <h6 className="review-section-title">{t('student.peerReviews.strengths', 'Strengths')}</h6>
                <p className="review-section-content">{review.strengths}</p>
              </div>
            )}
            
            {review.weaknesses && (
              <div className="review-section">
                <h6 className="review-section-title">{t('student.peerReviews.weaknesses', 'Areas for Improvement')}</h6>
                <p className="review-section-content">{review.weaknesses}</p>
              </div>
            )}
            
            {review.suggestions && (
              <div className="review-section">
                <h6 className="review-section-title">{t('student.peerReviews.suggestions', 'Suggestions')}</h6>
                <p className="review-section-content">{review.suggestions}</p>
              </div>
            )}
            
            {review.comments && (
              <div className="review-section">
                <h6 className="review-section-title">{t('student.peerReviews.additionalComments', 'Additional Comments')}</h6>
                <p className="review-section-content">{review.comments}</p>
              </div>
            )}
          </div>
        )}
        
        <div className="review-footer">
          <Button 
            variant="link" 
            className="review-toggle"
            onClick={() => toggleReviewExpand(review.id)}
          >
            {isExpanded ? 
              t('student.peerReviews.hideDetails', 'Hide Details') : 
              t('student.peerReviews.viewDetails', 'View Details')
            }
            <FontAwesomeIcon 
              icon={isExpanded ? faChevronUp : faChevronDown} 
              className="toggle-icon" 
            />
          </Button>
          
          <Button variant="outline-primary" size="sm">
            <FontAwesomeIcon icon={faEye} className="me-2" />
            {t('student.peerReviews.viewSubmission', 'View Submission')}
          </Button>
        </div>
      </Card>
    );
  };

  // Function to render empty state
  const renderEmptyState = (type) => {
    return (
      <div className="empty-state">
        <FontAwesomeIcon icon={faExclamationCircle} className="empty-icon" />
        <h5 className="empty-title">
          {type === 'received' 
            ? t('student.peerReviews.noReceivedReviews', 'No Reviews Received') 
            : t('student.peerReviews.noSubmittedReviews', 'No Reviews Submitted')}
        </h5>
        <p className="empty-message">
          {type === 'received'
            ? t('student.peerReviews.noReceivedReviewsMessage', 'You have not received any peer reviews yet.')
            : t('student.peerReviews.noSubmittedReviewsMessage', 'You have not submitted any peer reviews yet.')}
        </p>
        {type === 'submitted' && (
          <Button variant="primary">
            {t('student.peerReviews.reviewAssignments', 'Review Assignments')}
          </Button>
        )}
      </div>
    );
  };

  // Get filtered reviews based on active tab, search term, course filter, and sort by
  const getFilteredReviews = () => {
    const reviews = activeTab === 'received' ? receivedReviews : submittedReviews;
    
    return reviews
      .filter(review => {
        const matchesSearch = review.assignmentTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             review.courseName?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCourse = courseFilter === 'all' || review.courseId === parseInt(courseFilter);
        
        return matchesSearch && matchesCourse;
      })
      .sort((a, b) => {
        switch(sortBy) {
          case 'recent':
            return new Date(b.date) - new Date(a.date);
          case 'course':
            return a.courseName.localeCompare(b.courseName);
          case 'rating':
            return b.overallRating - a.overallRating;
          default:
            return 0;
        }
      });
  };

  const filteredReviews = getFilteredReviews();

  return (
    <Container fluid className="student-peer-reviews">
      <Row className="mb-4">
        <Col>
          <h2>{t('student.peerReviews.title', 'Peer Reviews')}</h2>
          <p className="text-muted">{t('student.peerReviews.subtitle', 'View peer reviews received and submitted')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={4}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('student.peerReviews.searchPlaceholder', 'Search reviews...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Select value={courseFilter} onChange={handleCourseChange}>
            <option value="all">{t('student.peerReviews.allCourses', 'All Courses')}</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select value={sortBy} onChange={handleSortChange}>
            <option value="recent">{t('student.peerReviews.sortRecent', 'Most Recent')}</option>
            <option value="course">{t('student.peerReviews.sortCourse', 'Course')}</option>
            <option value="rating">{t('student.peerReviews.sortRating', 'Rating')}</option>
          </Form.Select>
        </Col>
        <Col md={2} className="text-end">
          <Button variant="outline-secondary">
            <FontAwesomeIcon icon={faFilter} className="me-2" />
            {t('student.peerReviews.moreFilters', 'More Filters')}
          </Button>
        </Col>
      </Row>

      <Card className="shadow mb-4">
        <Card.Header>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
          >
            <Tab 
              eventKey="received" 
              title={
                <span>
                  {t('student.peerReviews.receivedReviews', 'Reviews Received')} 
                  <Badge bg="primary" className="ms-2">{receivedReviews.length}</Badge>
                </span>
              } 
            />
            <Tab 
              eventKey="submitted" 
              title={
                <span>
                  {t('student.peerReviews.submittedReviews', 'Reviews Submitted')} 
                  <Badge bg="primary" className="ms-2">{submittedReviews.length}</Badge>
                </span>
              } 
            />
          </Tabs>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">{t('student.peerReviews.loading', 'Loading peer reviews...')}</p>
            </div>
          ) : filteredReviews.length > 0 ? (
            <div className="reviews-container">
              {filteredReviews.map(review => renderReviewCard(review))}
            </div>
          ) : (
            renderEmptyState(activeTab)
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default StudentPeerReviews;
