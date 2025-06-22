import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Tabs, Tab, Badge, ProgressBar } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, 
  faFilter, 
  faFileAlt, 
  faCalendarAlt, 
  faHourglassHalf,
  faCheckCircle,
  faExclamationTriangle,
  faUpload,
  faEye,
  faSort
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import assignmentService from '../../services/assignmentService';
import './StudentAssignmentsList.css';

/**
 * StudentAssignmentsList component
 * 
 * Displays all assignments for a student with filtering, sorting, and status tracking
 * 
 * @component
 * @returns {JSX.Element} The rendered StudentAssignmentsList component
 */
const StudentAssignmentsList = () => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('dueDate');
  const [courseFilter, setCourseFilter] = useState('all');
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load assignments and courses data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch student assignments
        const assignmentsResponse = await assignmentService.getStudentAssignments();
        if (assignmentsResponse.success) {
          setAssignments(assignmentsResponse.data.assignments || []);
          
          // Extract unique courses for the filter dropdown
          const uniqueCourses = [...new Set(assignmentsResponse.data.assignments.map(assignment => assignment.courseId))].map(
            courseId => {
              const assignment = assignmentsResponse.data.assignments.find(a => a.courseId === courseId);
              return {
                id: courseId,
                name: assignment.course
              };
            }
          );
          setCourses(uniqueCourses);
        } else {
          setError('Failed to load assignments');
        }
      } catch (err) {
        console.error('Error loading assignments:', err);
        setError('An error occurred while loading assignments');
      } finally {
        setLoading(false);
      }
    };

    loadData();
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

  // Get status badge based on assignment status
  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending':
        return (
          <Badge bg="warning" className="status-badge">
            <FontAwesomeIcon icon={faHourglassHalf} className="me-1" />
            {t('student.assignments.pending', 'Pending')}
          </Badge>
        );
      case 'submitted':
        return (
          <Badge bg="info" className="status-badge">
            <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
            {t('student.assignments.submitted', 'Submitted')}
          </Badge>
        );
      case 'graded':
        return (
          <Badge bg="success" className="status-badge">
            <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
            {t('student.assignments.graded', 'Graded')}
          </Badge>
        );
      case 'late':
        return (
          <Badge bg="danger" className="status-badge">
            <FontAwesomeIcon icon={faExclamationTriangle} className="me-1" />
            {t('student.assignments.late', 'Late')}
          </Badge>
        );
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  // Filter and sort assignments based on user selections
  const getFilteredAssignments = () => {
    return assignments
      .filter(assignment => {
        const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             assignment.course.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCourse = courseFilter === 'all' || assignment.courseId === parseInt(courseFilter);
        const matchesTab = activeTab === 'all' || assignment.status === activeTab;
        
        return matchesSearch && matchesCourse && matchesTab;
      })
      .sort((a, b) => {
        switch(sortBy) {
          case 'dueDate':
            return new Date(a.dueDate) - new Date(b.dueDate);
          case 'title':
            return a.title.localeCompare(b.title);
          case 'course':
            return a.course.localeCompare(b.course);
          case 'points':
            // Sort by points, handling null values
            if (a.points === null && b.points === null) return 0;
            if (a.points === null) return 1;
            if (b.points === null) return -1;
            return b.points - a.points;
          default:
            return 0;
        }
      });
  };

  const filteredAssignments = getFilteredAssignments();

  // Calculate days remaining or overdue
  const getDaysRemaining = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return `${Math.abs(diffDays)} ${t('student.assignments.daysOverdue', 'days overdue')}`;
    } else if (diffDays === 0) {
      return t('student.assignments.dueToday', 'Due today');
    } else if (diffDays === 1) {
      return t('student.assignments.dueTomorrow', 'Due tomorrow');
    } else {
      return `${diffDays} ${t('student.assignments.daysRemaining', 'days remaining')}`;
    }
  };

  if (loading) {
    return (
      <Container fluid className="student-assignments-list">
        <Row className="mb-4">
          <Col>
            <h2>{t('student.assignments.title', 'My Assignments')}</h2>
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading assignments...</p>
            </div>
          </Col>
        </Row>
      </Container>
    );
  }

  if (error) {
    return (
      <Container fluid className="student-assignments-list">
        <Row className="mb-4">
          <Col>
            <h2>{t('student.assignments.title', 'My Assignments')}</h2>
            <div className="alert alert-danger" role="alert">
              <h4 className="alert-heading">Error Loading Assignments</h4>
              <p>{error}</p>
              <Button variant="outline-danger" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container fluid className="student-assignments-list">
      <Row className="mb-4">
        <Col>
          <h2>{t('student.assignments.title', 'My Assignments')}</h2>
          <p className="text-muted">{t('student.assignments.subtitle', 'View and manage your course assignments')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={4}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('student.assignments.searchPlaceholder', 'Search assignments...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Select value={courseFilter} onChange={handleCourseChange}>
            <option value="all">{t('student.assignments.allCourses', 'All Courses')}</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select value={sortBy} onChange={handleSortChange}>
            <option value="dueDate">{t('student.assignments.sortDueDate', 'Due Date')}</option>
            <option value="title">{t('student.assignments.sortTitle', 'Title (A-Z)')}</option>
            <option value="course">{t('student.assignments.sortCourse', 'Course')}</option>
            <option value="points">{t('student.assignments.sortPoints', 'Points')}</option>
          </Form.Select>
        </Col>
        <Col md={2} className="text-end">
          <Button variant="outline-secondary">
            <FontAwesomeIcon icon={faFilter} className="me-2" />
            {t('student.assignments.moreFilters', 'More Filters')}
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
            <Tab eventKey="all" title={t('student.assignments.allAssignments', 'All')} />
            <Tab eventKey="pending" title={t('student.assignments.pending', 'Pending')} />
            <Tab eventKey="submitted" title={t('student.assignments.submitted', 'Submitted')} />
            <Tab eventKey="graded" title={t('student.assignments.graded', 'Graded')} />
            <Tab eventKey="late" title={t('student.assignments.late', 'Late')} />
          </Tabs>
        </Card.Header>
        <Card.Body>
          {filteredAssignments.length > 0 ? (
            <div className="assignments-container">
              {filteredAssignments.map(assignment => (
                <Card key={assignment.id} className="assignment-card mb-3">
                  <Card.Body>
                    <Row>
                      <Col md={8}>
                        <div className="d-flex align-items-start">
                          <div className="assignment-icon">
                            <FontAwesomeIcon icon={faFileAlt} />
                          </div>
                          <div className="assignment-details">
                            <h5 className="assignment-title">{assignment.title}</h5>
                            <p className="assignment-course">{assignment.course}</p>
                            <div className="assignment-meta">
                              <div className="assignment-meta-item">
                                <FontAwesomeIcon icon={faCalendarAlt} className="meta-icon" />
                                <span>
                                  {t('student.assignments.due', 'Due')}: {assignment.dueDate} 
                                  <span className="days-remaining">
                                    ({getDaysRemaining(assignment.dueDate)})
                                  </span>
                                </span>
                              </div>
                              <div className="assignment-meta-item">
                                <span>
                                  {t('student.assignments.points', 'Points')}: {assignment.points !== null ? assignment.points : '-'}/{assignment.maxPoints}
                                </span>
                              </div>
                            </div>
                            {assignment.attachments.length > 0 && (
                              <div className="assignment-attachments">
                                <p className="attachments-label">{t('student.assignments.attachments', 'Attachments')}:</p>
                                <div className="attachment-list">
                                  {assignment.attachments.map((attachment, index) => (
                                    <a key={index} href={attachment.url} className="attachment-link">
                                      {attachment.name}
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                            {assignment.feedback && (
                              <div className="assignment-feedback">
                                <p className="feedback-label">{t('student.assignments.feedback', 'Feedback')}:</p>
                                <p className="feedback-text">{assignment.feedback}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </Col>
                      <Col md={4} className="d-flex flex-column align-items-end justify-content-between">
                        <div className="assignment-status">
                          {getStatusBadge(assignment.status)}
                        </div>
                        <div className="assignment-actions">
                          {(assignment.status === 'pending' || assignment.status === 'late') && (
                            <Button variant="primary">
                              <FontAwesomeIcon icon={faUpload} className="me-2" />
                              {t('student.assignments.submit', 'Submit')}
                            </Button>
                          )}
                          {assignment.status === 'submitted' && (
                            <Button variant="outline-primary">
                              <FontAwesomeIcon icon={faEye} className="me-2" />
                              {t('student.assignments.viewSubmission', 'View Submission')}
                            </Button>
                          )}
                          {assignment.status === 'graded' && (
                            <Button variant="outline-success">
                              <FontAwesomeIcon icon={faEye} className="me-2" />
                              {t('student.assignments.viewFeedback', 'View Feedback')}
                            </Button>
                          )}
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-5">
              <p>{t('student.assignments.noAssignmentsFound', 'No assignments found matching your criteria')}</p>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default StudentAssignmentsList;
