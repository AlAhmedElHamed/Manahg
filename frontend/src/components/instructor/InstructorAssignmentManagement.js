import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Tabs, Tab, ProgressBar } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEdit, 
  faTrash, 
  faPlus, 
  faEye, 
  faSearch,
  faCheck,
  faGraduationCap
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import assignmentService from '../../services/assignmentService';
import './InstructorAssignmentManagement.css';

/**
 * InstructorAssignmentManagement component
 * 
 * Allows instructors to create, manage, and grade assignments for their courses
 * 
 * @component
 * @returns {JSX.Element} The rendered InstructorAssignmentManagement component
 */
const InstructorAssignmentManagement = () => {
  const { t } = useTranslation('courses');
  const [assignments, setAssignments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [activeTab, setActiveTab] = useState('active');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load assignments and courses data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch assignments for instructor
        const assignmentsResponse = await assignmentService.getInstructorAssignments();
        if (assignmentsResponse.success) {
          setAssignments(assignmentsResponse.data.assignments || []);
          
          // Extract unique courses for the filter dropdown
          const uniqueCourses = [...new Set(assignmentsResponse.data.assignments.map(assignment => assignment.courseId))].map(
            courseId => {
              const assignment = assignmentsResponse.data.assignments.find(a => a.courseId === courseId);
              return {
                id: courseId,
                name: assignment.courseName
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

  const handleFilterChange = (e) => {
    setFilterCourse(e.target.value);
  };

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterCourse === 'all' || assignment.courseId.toString() === filterCourse;
    const matchesTab = 
      (activeTab === 'active' && assignment.status !== 'archived') ||
      (activeTab === 'archived' && assignment.status === 'archived');
    
    return matchesSearch && matchesFilter && matchesTab;
  });

  const getStatusBadge = (status) => {
    switch(status) {
      case 'active':
        return <Badge bg="success">Active</Badge>;
      case 'draft':
        return <Badge bg="warning">Draft</Badge>;
      case 'archived':
        return <Badge bg="secondary">Archived</Badge>;
      default:
        return <Badge bg="info">{status}</Badge>;
    }
  };

  const getTypeBadge = (type) => {
    switch(type) {
      case 'project':
        return <Badge bg="primary">Project</Badge>;
      case 'exercise':
        return <Badge bg="info">Exercise</Badge>;
      case 'essay':
        return <Badge bg="dark">Essay</Badge>;
      default:
        return <Badge bg="light" text="dark">{type}</Badge>;
    }
  };

  const getGradingProgress = (submission, graded) => {
    if (submission === 0) return 0;
    return Math.round((graded / submission) * 100);
  };

  if (loading) {
    return (
      <Container fluid className="instructor-assignment-management">
        <Row className="mb-4">
          <Col>
            <h2>{t('instructor.assignmentManagement.title', 'Assignment Management')}</h2>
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
      <Container fluid className="instructor-assignment-management">
        <Row className="mb-4">
          <Col>
            <h2>{t('instructor.assignmentManagement.title', 'Assignment Management')}</h2>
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
    <Container fluid className="instructor-assignment-management">
      <Row className="mb-4">
        <Col>
          <h2>{t('instructor.assignmentManagement.title', 'Assignment Management')}</h2>
          <p className="text-muted">{t('instructor.assignmentManagement.subtitle', 'Create and manage assignments for your courses')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('instructor.assignmentManagement.searchPlaceholder', 'Search assignments...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Select value={filterCourse} onChange={handleFilterChange}>
            <option value="all">{t('instructor.assignmentManagement.filterAllCourses', 'All Courses')}</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3} className="text-end">
          <Button variant="primary">
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            {t('instructor.assignmentManagement.addAssignment', 'Add Assignment')}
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
            <Tab eventKey="active" title={t('instructor.assignmentManagement.activeAssignments', 'Active Assignments')} />
            <Tab eventKey="archived" title={t('instructor.assignmentManagement.archivedAssignments', 'Archived Assignments')} />
          </Tabs>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>{t('instructor.assignmentManagement.assignmentTitle', 'Assignment Title')}</th>
                <th>{t('instructor.assignmentManagement.course', 'Course')}</th>
                <th>{t('instructor.assignmentManagement.type', 'Type')}</th>
                <th>{t('instructor.assignmentManagement.status', 'Status')}</th>
                <th>{t('instructor.assignmentManagement.dueDate', 'Due Date')}</th>
                <th>{t('instructor.assignmentManagement.gradingProgress', 'Grading Progress')}</th>
                <th>{t('instructor.assignmentManagement.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssignments.length > 0 ? (
                filteredAssignments.map(assignment => (
                  <tr key={assignment.id}>
                    <td>
                      <div className="assignment-title">{assignment.title}</div>
                      <div className="assignment-meta">
                        {assignment.points} points
                      </div>
                    </td>
                    <td>{assignment.courseName}</td>
                    <td>{getTypeBadge(assignment.type)}</td>
                    <td>{getStatusBadge(assignment.status)}</td>
                    <td>{assignment.dueDate}</td>
                    <td>
                      <div className="grading-progress">
                        <ProgressBar 
                          now={getGradingProgress(assignment.submissionCount, assignment.gradedCount)} 
                          label={`${assignment.gradedCount}/${assignment.submissionCount}`}
                          variant={getGradingProgress(assignment.submissionCount, assignment.gradedCount) === 100 ? "success" : "primary"}
                        />
                      </div>
                    </td>
                    <td>
                      <Button variant="outline-primary" size="sm" className="me-2" title="View Assignment">
                        <FontAwesomeIcon icon={faEye} />
                      </Button>
                      <Button variant="outline-secondary" size="sm" className="me-2" title="Edit Assignment">
                        <FontAwesomeIcon icon={faEdit} />
                      </Button>
                      <Button variant="outline-success" size="sm" className="me-2" title="Grade Submissions">
                        <FontAwesomeIcon icon={faGraduationCap} />
                      </Button>
                      <Button variant="outline-danger" size="sm" title="Delete Assignment">
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    {t('instructor.assignmentManagement.noAssignments', 'No assignments found matching your criteria')}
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

export default InstructorAssignmentManagement;
