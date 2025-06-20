import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Tabs, Tab, Badge, ProgressBar } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, 
  faFilter, 
  faBook, 
  faPlayCircle, 
  faDownload,
  faSort,
  faStar,
  faCertificate,
  faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './StudentEnrolledCourses.css';

/**
 * StudentEnrolledCourses component
 * 
 * Displays all courses a student is enrolled in with filtering, search, and progress tracking
 * 
 * @component
 * @returns {JSX.Element} The rendered StudentEnrolledCourses component
 */
const StudentEnrolledCourses = () => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('inProgress');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);

  // Mock data for demonstration
  useEffect(() => {
    // In a real app, this would be an API call
    const mockCategories = [
      { id: 1, name: 'Web Development' },
      { id: 2, name: 'Data Science' },
      { id: 3, name: 'Design' },
      { id: 4, name: 'Business' },
      { id: 5, name: 'Marketing' }
    ];
    
    const mockCourses = [
      {
        id: 1,
        title: 'Introduction to React',
        instructor: 'John Smith',
        category: 'Web Development',
        categoryId: 1,
        thumbnail: 'https://via.placeholder.com/300x200?text=React',
        enrollmentDate: '2025-05-15',
        progress: 65,
        status: 'inProgress',
        nextLesson: 'React Hooks',
        rating: 4.8,
        totalLessons: 24,
        completedLessons: 16,
        expiryDate: '2026-05-15'
      },
      {
        id: 2,
        title: 'Advanced JavaScript Patterns',
        instructor: 'Sarah Johnson',
        category: 'Web Development',
        categoryId: 1,
        thumbnail: 'https://via.placeholder.com/300x200?text=JavaScript',
        enrollmentDate: '2025-04-20',
        progress: 42,
        status: 'inProgress',
        nextLesson: 'Factory Patterns',
        rating: 4.9,
        totalLessons: 32,
        completedLessons: 13,
        expiryDate: '2026-04-20'
      },
      {
        id: 3,
        title: 'Python for Data Science',
        instructor: 'Michael Brown',
        category: 'Data Science',
        categoryId: 2,
        thumbnail: 'https://via.placeholder.com/300x200?text=Python',
        enrollmentDate: '2025-03-10',
        progress: 100,
        status: 'completed',
        nextLesson: null,
        rating: 4.7,
        totalLessons: 28,
        completedLessons: 28,
        expiryDate: '2026-03-10',
        certificateUrl: 'https://coursefunnels.com/certificates/python-ds-123'
      },
      {
        id: 4,
        title: 'UI/UX Design Fundamentals',
        instructor: 'Emily Davis',
        category: 'Design',
        categoryId: 3,
        thumbnail: 'https://via.placeholder.com/300x200?text=UI/UX',
        enrollmentDate: '2025-06-01',
        progress: 15,
        status: 'inProgress',
        nextLesson: 'User Research Methods',
        rating: 4.5,
        totalLessons: 20,
        completedLessons: 3,
        expiryDate: '2026-06-01'
      },
      {
        id: 5,
        title: 'Digital Marketing Essentials',
        instructor: 'Robert Wilson',
        category: 'Marketing',
        categoryId: 5,
        thumbnail: 'https://via.placeholder.com/300x200?text=Marketing',
        enrollmentDate: '2025-02-15',
        progress: 100,
        status: 'completed',
        nextLesson: null,
        rating: 4.6,
        totalLessons: 18,
        completedLessons: 18,
        expiryDate: '2026-02-15',
        certificateUrl: 'https://coursefunnels.com/certificates/digital-marketing-456'
      },
      {
        id: 6,
        title: 'Business Analytics',
        instructor: 'Jennifer Lee',
        category: 'Business',
        categoryId: 4,
        thumbnail: 'https://via.placeholder.com/300x200?text=Business',
        enrollmentDate: '2025-01-20',
        progress: 78,
        status: 'inProgress',
        nextLesson: 'Predictive Analytics',
        rating: 4.4,
        totalLessons: 22,
        completedLessons: 17,
        expiryDate: '2026-01-20'
      }
    ];
    
    setCategories(mockCategories);
    setCourses(mockCourses);
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const handleCategoryChange = (e) => {
    setCategoryFilter(e.target.value);
  };

  // Filter and sort courses based on user selections
  const getFilteredCourses = () => {
    return courses
      .filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             course.instructor.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'all' || course.categoryId === parseInt(categoryFilter);
        const matchesTab = activeTab === 'all' || course.status === activeTab;
        
        return matchesSearch && matchesCategory && matchesTab;
      })
      .sort((a, b) => {
        switch(sortBy) {
          case 'recent':
            return new Date(b.enrollmentDate) - new Date(a.enrollmentDate);
          case 'title':
            return a.title.localeCompare(b.title);
          case 'progress':
            return b.progress - a.progress;
          case 'rating':
            return b.rating - a.rating;
          default:
            return 0;
        }
      });
  };

  const filteredCourses = getFilteredCourses();

  return (
    <Container fluid className="student-enrolled-courses">
      <Row className="mb-4">
        <Col>
          <h2>{t('student.enrolledCourses.title', 'My Courses')}</h2>
          <p className="text-muted">{t('student.enrolledCourses.subtitle', 'Manage and track your enrolled courses')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={4}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('student.enrolledCourses.searchPlaceholder', 'Search courses...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Select value={categoryFilter} onChange={handleCategoryChange}>
            <option value="all">{t('student.enrolledCourses.allCategories', 'All Categories')}</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select value={sortBy} onChange={handleSortChange}>
            <option value="recent">{t('student.enrolledCourses.sortRecent', 'Most Recent')}</option>
            <option value="title">{t('student.enrolledCourses.sortTitle', 'Title (A-Z)')}</option>
            <option value="progress">{t('student.enrolledCourses.sortProgress', 'Progress')}</option>
            <option value="rating">{t('student.enrolledCourses.sortRating', 'Rating')}</option>
          </Form.Select>
        </Col>
        <Col md={2} className="text-end">
          <Button variant="outline-secondary">
            <FontAwesomeIcon icon={faFilter} className="me-2" />
            {t('student.enrolledCourses.moreFilters', 'More Filters')}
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
            <Tab eventKey="all" title={t('student.enrolledCourses.allCourses', 'All Courses')} />
            <Tab eventKey="inProgress" title={t('student.enrolledCourses.inProgress', 'In Progress')} />
            <Tab eventKey="completed" title={t('student.enrolledCourses.completed', 'Completed')} />
          </Tabs>
        </Card.Header>
        <Card.Body>
          {filteredCourses.length > 0 ? (
            <Row>
              {filteredCourses.map(course => (
                <Col md={6} lg={4} key={course.id} className="mb-4">
                  <Card className="course-card h-100">
                    <div className="course-thumbnail">
                      <img src={course.thumbnail} alt={course.title} className="img-fluid" />
                      <div className="course-progress-overlay">
                        <ProgressBar 
                          now={course.progress} 
                          label={`${course.progress}%`} 
                          variant={course.progress === 100 ? "success" : "primary"}
                        />
                      </div>
                    </div>
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <Badge bg="info" className="category-badge">{course.category}</Badge>
                        <div className="course-rating">
                          <FontAwesomeIcon icon={faStar} className="rating-icon" />
                          <span>{course.rating}</span>
                        </div>
                      </div>
                      <h5 className="course-title">{course.title}</h5>
                      <p className="course-instructor">{t('student.enrolledCourses.instructor', 'Instructor')}: {course.instructor}</p>
                      
                      <div className="course-meta">
                        <div className="course-meta-item">
                          <FontAwesomeIcon icon={faBook} className="meta-icon" />
                          <span>{course.completedLessons}/{course.totalLessons} {t('student.enrolledCourses.lessons', 'lessons')}</span>
                        </div>
                        <div className="course-meta-item">
                          <FontAwesomeIcon icon={faCalendarAlt} className="meta-icon" />
                          <span>{t('student.enrolledCourses.expires', 'Expires')}: {course.expiryDate}</span>
                        </div>
                      </div>
                      
                      {course.status === 'inProgress' && (
                        <div className="next-lesson">
                          <p className="next-lesson-label">{t('student.enrolledCourses.nextLesson', 'Next Lesson')}:</p>
                          <p className="next-lesson-title">{course.nextLesson}</p>
                        </div>
                      )}
                      
                      {course.status === 'completed' && course.certificateUrl && (
                        <div className="certificate-available">
                          <FontAwesomeIcon icon={faCertificate} className="certificate-icon" />
                          <span>{t('student.enrolledCourses.certificateAvailable', 'Certificate Available')}</span>
                        </div>
                      )}
                    </Card.Body>
                    <Card.Footer>
                      <Button 
                        variant="primary" 
                        className="w-100"
                      >
                        {course.status === 'completed' ? (
                          <>
                            <FontAwesomeIcon icon={faDownload} className="me-2" />
                            {t('student.enrolledCourses.downloadCertificate', 'Download Certificate')}
                          </>
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faPlayCircle} className="me-2" />
                            {t('student.enrolledCourses.continueLearning', 'Continue Learning')}
                          </>
                        )}
                      </Button>
                    </Card.Footer>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <div className="text-center py-5">
              <p>{t('student.enrolledCourses.noCoursesFound', 'No courses found matching your criteria')}</p>
              <Button variant="outline-primary">
                {t('student.enrolledCourses.browseCourses', 'Browse Available Courses')}
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default StudentEnrolledCourses;
