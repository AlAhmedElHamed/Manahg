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

  // Mock data for demonstration
  useEffect(() => {
    // In a real app, this would be an API call
    const mockCourses = [
      { id: 1, name: 'Introduction to React' },
      { id: 2, name: 'Advanced JavaScript Patterns' },
      { id: 3, name: 'Python for Data Science' },
      { id: 4, name: 'UI/UX Design Fundamentals' }
    ];
    
    const mockAssignments = [
      {
        id: 1,
        title: 'Build a Todo App with React Hooks',
        course: 'Introduction to React',
        courseId: 1,
        dueDate: '2025-06-25',
        status: 'pending',
        points: 100,
        maxPoints: 100,
        description: 'Create a simple todo application using React Hooks for state management.',
        submissionType: 'file',
        hasSubmitted: false,
        feedback: null,
        attachments: [
          { name: 'Assignment_Instructions.pdf', url: '#' },
          { name: 'Starter_Code.zip', url: '#' }
        ]
      },
      {
        id: 2,
        title: 'Implement Factory Pattern',
        course: 'Advanced JavaScript Patterns',
        courseId: 2,
        dueDate: '2025-06-30',
        status: 'pending',
        points: null,
        maxPoints: 50,
        description: 'Implement the Factory Pattern to create different types of UI components.',
        submissionType: 'file',
        hasSubmitted: false,
        feedback: null,
        attachments: [
          { name: 'Factory_Pattern_Guide.pdf', url: '#' }
        ]
      },
      {
        id: 3,
        title: 'Data Visualization with Matplotlib',
        course: 'Python for Data Science',
        courseId: 3,
        dueDate: '2025-06-15',
        status: 'submitted',
        points: null,
        maxPoints: 80,
        description: 'Create visualizations of the provided dataset using Matplotlib.',
        submissionType: 'file',
        hasSubmitted: true,
        submissionDate: '2025-06-14',
        feedback: null,
        attachments: [
          { name: 'Dataset.csv', url: '#' },
          { name: 'Visualization_Requirements.pdf', url: '#' }
        ]
      },
      {
        id: 4,
        title: 'User Persona Development',
        course: 'UI/UX Design Fundamentals',
        courseId: 4,
        dueDate: '2025-06-10',
        status: 'graded',
        points: 85,
        maxPoints: 100,
        description: 'Create detailed user personas for an e-commerce application.',
        submissionType: 'file',
        hasSubmitted: true,
        submissionDate: '2025-06-08',
        feedback: 'Great work on the personas! The demographic research is thorough, but consider adding more details about user pain points.',
        attachments: [
          { name: 'Persona_Template.pdf', url: '#' }
        ]
      },
      {
        id: 5,
        title: 'React Component Testing',
        course: 'Introduction to React',
        courseId: 1,
        dueDate: '2025-06-05',
        status: 'graded',
        points: 92,
        maxPoints: 100,
        description: 'Write unit tests for React components using Jest and React Testing Library.',
        submissionType: 'file',
        hasSubmitted: true,
        submissionDate: '2025-06-04',
        feedback: 'Excellent test coverage! Your tests are well-structured and cover all the required functionality.',
        attachments: [
          { name: 'Testing_Guide.pdf', url: '#' },
          { name: 'Component_Code.js', url: '#' }
        ]
      },
      {
        id: 6,
        title: 'Implement Observer Pattern',
        course: 'Advanced JavaScript Patterns',
        courseId: 2,
        dueDate: '2025-06-18',
        status: 'late',
        points: null,
        maxPoints: 50,
        description: 'Implement the Observer Pattern for a notification system.',
        submissionType: 'file',
        hasSubmitted: false,
        feedback: null,
        attachments: [
          { name: 'Observer_Pattern_Guide.pdf', url: '#' }
        ]
      }
    ];
    
    setCourses(mockCourses);
    setAssignments(mockAssignments);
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
