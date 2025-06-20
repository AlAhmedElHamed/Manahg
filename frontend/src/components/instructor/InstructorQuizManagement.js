import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Tabs, Tab } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEdit, 
  faTrash, 
  faPlus, 
  faEye, 
  faSearch
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './InstructorQuizManagement.css';

/**
 * InstructorQuizManagement component
 * 
 * Allows instructors to manage quizzes for their courses
 * 
 * @component
 * @returns {JSX.Element} The rendered InstructorQuizManagement component
 */
const InstructorQuizManagement = () => {
  const { t } = useTranslation('courses');
  const [quizzes, setQuizzes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [activeTab, setActiveTab] = useState('active');
  const [courses, setCourses] = useState([]);

  // Mock data for demonstration
  useEffect(() => {
    // In a real app, this would be an API call
    const mockQuizzes = [
      {
        id: 1,
        title: 'React Fundamentals Quiz',
        courseId: 1,
        courseName: 'Introduction to React',
        status: 'published',
        questions: 15,
        timeLimit: 30,
        attempts: 124,
        avgScore: 78,
        lastUpdated: '2025-06-05'
      },
      {
        id: 2,
        title: 'JavaScript Closures',
        courseId: 2,
        courseName: 'Advanced JavaScript Patterns',
        status: 'draft',
        questions: 10,
        timeLimit: 20,
        attempts: 0,
        avgScore: 0,
        lastUpdated: '2025-06-18'
      },
      {
        id: 3,
        title: 'MongoDB Basics',
        courseId: 3,
        courseName: 'Full Stack Development with MERN',
        status: 'published',
        questions: 12,
        timeLimit: 25,
        attempts: 67,
        avgScore: 82,
        lastUpdated: '2025-05-25'
      },
      {
        id: 4,
        title: 'CSS Animation Principles',
        courseId: 4,
        courseName: 'CSS Animations and Transitions',
        status: 'archived',
        questions: 8,
        timeLimit: 15,
        attempts: 98,
        avgScore: 91,
        lastUpdated: '2025-03-15'
      }
    ];
    
    setQuizzes(mockQuizzes);
    
    // Extract unique courses for the filter dropdown
    const uniqueCourses = [...new Set(mockQuizzes.map(quiz => quiz.courseId))].map(
      courseId => {
        const quiz = mockQuizzes.find(q => q.courseId === courseId);
        return {
          id: courseId,
          name: quiz.courseName
        };
      }
    );
    
    setCourses(uniqueCourses);
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e) => {
    setFilterCourse(e.target.value);
  };

  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterCourse === 'all' || quiz.courseId.toString() === filterCourse;
    const matchesTab = 
      (activeTab === 'active' && quiz.status !== 'archived') ||
      (activeTab === 'archived' && quiz.status === 'archived');
    
    return matchesSearch && matchesFilter && matchesTab;
  });

  const getStatusBadge = (status) => {
    switch(status) {
      case 'published':
        return <Badge bg="success">Published</Badge>;
      case 'draft':
        return <Badge bg="warning">Draft</Badge>;
      case 'archived':
        return <Badge bg="secondary">Archived</Badge>;
      default:
        return <Badge bg="info">{status}</Badge>;
    }
  };

  return (
    <Container fluid className="instructor-quiz-management">
      <Row className="mb-4">
        <Col>
          <h2>{t('instructor.quizManagement.title', 'Quiz Management')}</h2>
          <p className="text-muted">{t('instructor.quizManagement.subtitle', 'Create and manage quizzes for your courses')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('instructor.quizManagement.searchPlaceholder', 'Search quizzes...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Select value={filterCourse} onChange={handleFilterChange}>
            <option value="all">{t('instructor.quizManagement.filterAllCourses', 'All Courses')}</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3} className="text-end">
          <Button variant="primary">
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            {t('instructor.quizManagement.addQuiz', 'Add Quiz')}
          </Button>
        </Col>
      </Row>

      <Card className="shadow">
        <Card.Header>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
          >
            <Tab eventKey="active" title={t('instructor.quizManagement.activeQuizzes', 'Active Quizzes')} />
            <Tab eventKey="archived" title={t('instructor.quizManagement.archivedQuizzes', 'Archived Quizzes')} />
          </Tabs>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>{t('instructor.quizManagement.quizTitle', 'Quiz Title')}</th>
                <th>{t('instructor.quizManagement.course', 'Course')}</th>
                <th>{t('instructor.quizManagement.status', 'Status')}</th>
                <th>{t('instructor.quizManagement.questions', 'Questions')}</th>
                <th>{t('instructor.quizManagement.attempts', 'Attempts')}</th>
                <th>{t('instructor.quizManagement.avgScore', 'Avg. Score')}</th>
                <th>{t('instructor.quizManagement.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuizzes.length > 0 ? (
                filteredQuizzes.map(quiz => (
                  <tr key={quiz.id}>
                    <td>
                      <div className="quiz-title">{quiz.title}</div>
                      <div className="quiz-meta">
                        {quiz.timeLimit} min | {quiz.lastUpdated}
                      </div>
                    </td>
                    <td>{quiz.courseName}</td>
                    <td>{getStatusBadge(quiz.status)}</td>
                    <td>{quiz.questions}</td>
                    <td>{quiz.attempts}</td>
                    <td>{quiz.avgScore > 0 ? `${quiz.avgScore}%` : '-'}</td>
                    <td>
                      <Button variant="outline-primary" size="sm" className="me-2" title="View Quiz">
                        <FontAwesomeIcon icon={faEye} />
                      </Button>
                      <Button variant="outline-secondary" size="sm" className="me-2" title="Edit Quiz">
                        <FontAwesomeIcon icon={faEdit} />
                      </Button>
                      <Button variant="outline-danger" size="sm" title="Delete Quiz">
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    {t('instructor.quizManagement.noQuizzes', 'No quizzes found matching your criteria')}
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default InstructorQuizManagement;
