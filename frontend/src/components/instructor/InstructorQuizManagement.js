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
import quizService from '../../services/quizService';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load quizzes and courses data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch quizzes for instructor
        const quizzesResponse = await quizService.getInstructorQuizzes();
        if (quizzesResponse.success) {
          setQuizzes(quizzesResponse.data.quizzes || []);
          
          // Extract unique courses for the filter dropdown
          const uniqueCourses = [...new Set(quizzesResponse.data.quizzes.map(quiz => quiz.courseId))].map(
            courseId => {
              const quiz = quizzesResponse.data.quizzes.find(q => q.courseId === courseId);
              return {
                id: courseId,
                name: quiz.courseName
              };
            }
          );
          setCourses(uniqueCourses);
        } else {
          setError('Failed to load quizzes');
        }
      } catch (err) {
        console.error('Error loading quizzes:', err);
        setError('An error occurred while loading quizzes');
      } finally {
        setLoading(false);
      }
    };

    loadData();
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

  if (loading) {
    return (
      <Container fluid className="instructor-quiz-management">
        <Row className="mb-4">
          <Col>
            <h2>{t('instructor.quizManagement.title', 'Quiz Management')}</h2>
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading quizzes...</p>
            </div>
          </Col>
        </Row>
      </Container>
    );
  }

  if (error) {
    return (
      <Container fluid className="instructor-quiz-management">
        <Row className="mb-4">
          <Col>
            <h2>{t('instructor.quizManagement.title', 'Quiz Management')}</h2>
            <div className="alert alert-danger" role="alert">
              <h4 className="alert-heading">Error Loading Quizzes</h4>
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
