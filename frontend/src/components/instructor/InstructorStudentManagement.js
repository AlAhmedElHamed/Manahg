import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Tabs, Tab, Dropdown } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUserGraduate,
  faEnvelope,
  faSearch,
  faFilter,
  faEllipsisV,
  faUserPlus,
  faFileExport,
  faFileImport
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './InstructorStudentManagement.css';

/**
 * InstructorStudentManagement component
 * 
 * Allows instructors to manage students enrolled in their courses
 * 
 * @component
 * @returns {JSX.Element} The rendered InstructorStudentManagement component
 */
const InstructorStudentManagement = () => {
  const { t } = useTranslation('courses');
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [activeTab, setActiveTab] = useState('active');
  const [courses, setCourses] = useState([]);

  // Mock data for demonstration
  useEffect(() => {
    // In a real app, this would be an API call
    const mockStudents = [
      {
        id: 1,
        name: 'Alex Johnson',
        email: 'alex.johnson@example.com',
        courseId: 1,
        courseName: 'Introduction to React',
        enrollmentDate: '2025-05-10',
        progress: 75,
        lastActive: '2025-06-19',
        status: 'active'
      },
      {
        id: 2,
        name: 'Maria Garcia',
        email: 'maria.garcia@example.com',
        courseId: 1,
        courseName: 'Introduction to React',
        enrollmentDate: '2025-05-15',
        progress: 82,
        lastActive: '2025-06-20',
        status: 'active'
      },
      {
        id: 3,
        name: 'James Wilson',
        email: 'james.wilson@example.com',
        courseId: 2,
        courseName: 'Advanced JavaScript Patterns',
        enrollmentDate: '2025-06-01',
        progress: 45,
        lastActive: '2025-06-18',
        status: 'active'
      },
      {
        id: 4,
        name: 'Sarah Ahmed',
        email: 'sarah.ahmed@example.com',
        courseId: 3,
        courseName: 'Full Stack Development with MERN',
        enrollmentDate: '2025-05-05',
        progress: 92,
        lastActive: '2025-06-20',
        status: 'active'
      },
      {
        id: 5,
        name: 'David Lee',
        email: 'david.lee@example.com',
        courseId: 4,
        courseName: 'CSS Animations and Transitions',
        enrollmentDate: '2025-03-01',
        progress: 100,
        lastActive: '2025-04-15',
        status: 'completed'
      }
    ];
    
    setStudents(mockStudents);
    
    // Extract unique courses for the filter dropdown
    const uniqueCourses = [...new Set(mockStudents.map(student => student.courseId))].map(
      courseId => {
        const student = mockStudents.find(s => s.courseId === courseId);
        return {
          id: courseId,
          name: student.courseName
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

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterCourse === 'all' || student.courseId.toString() === filterCourse;
    const matchesTab = 
      (activeTab === 'active' && student.status !== 'completed') ||
      (activeTab === 'completed' && student.status === 'completed');
    
    return matchesSearch && matchesFilter && matchesTab;
  });

  const getProgressClass = (progress) => {
    if (progress < 25) return 'danger';
    if (progress < 50) return 'warning';
    if (progress < 75) return 'info';
    return 'success';
  };

  return (
    <Container fluid className="instructor-student-management">
      <Row className="mb-4">
        <Col>
          <h2>{t('instructor.studentManagement.title', 'Student Management')}</h2>
          <p className="text-muted">{t('instructor.studentManagement.subtitle', 'Manage students enrolled in your courses')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={5}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('instructor.studentManagement.searchPlaceholder', 'Search by name or email...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Select value={filterCourse} onChange={handleFilterChange}>
            <option value="all">{t('instructor.studentManagement.filterAllCourses', 'All Courses')}</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={4} className="text-end">
          <Button variant="outline-secondary" className="me-2">
            <FontAwesomeIcon icon={faFileExport} className="me-2" />
            {t('instructor.studentManagement.exportData', 'Export')}
          </Button>
          <Button variant="outline-secondary" className="me-2">
            <FontAwesomeIcon icon={faFileImport} className="me-2" />
            {t('instructor.studentManagement.importData', 'Import')}
          </Button>
          <Button variant="primary">
            <FontAwesomeIcon icon={faUserPlus} className="me-2" />
            {t('instructor.studentManagement.addStudent', 'Add Student')}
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
            <Tab eventKey="active" title={t('instructor.studentManagement.activeStudents', 'Active Students')} />
            <Tab eventKey="completed" title={t('instructor.studentManagement.completedStudents', 'Completed')} />
          </Tabs>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>{t('instructor.studentManagement.studentName', 'Student Name')}</th>
                <th>{t('instructor.studentManagement.email', 'Email')}</th>
                <th>{t('instructor.studentManagement.course', 'Course')}</th>
                <th>{t('instructor.studentManagement.enrollmentDate', 'Enrollment Date')}</th>
                <th>{t('instructor.studentManagement.progress', 'Progress')}</th>
                <th>{t('instructor.studentManagement.lastActive', 'Last Active')}</th>
                <th>{t('instructor.studentManagement.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map(student => (
                  <tr key={student.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="student-avatar me-2">
                          <FontAwesomeIcon icon={faUserGraduate} />
                        </div>
                        <div>{student.name}</div>
                      </div>
                    </td>
                    <td>{student.email}</td>
                    <td>{student.courseName}</td>
                    <td>{student.enrollmentDate}</td>
                    <td>
                      <div className="progress-wrapper">
                        <div className="progress">
                          <div 
                            className={`progress-bar bg-${getProgressClass(student.progress)}`}
                            role="progressbar" 
                            style={{ width: `${student.progress}%` }}
                            aria-valuenow={student.progress} 
                            aria-valuemin="0" 
                            aria-valuemax="100"
                          >
                            {student.progress}%
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{student.lastActive}</td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant="light" size="sm" id={`dropdown-${student.id}`}>
                          <FontAwesomeIcon icon={faEllipsisV} />
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item href="#">
                            <FontAwesomeIcon icon={faUserGraduate} className="me-2" />
                            {t('instructor.studentManagement.viewProfile', 'View Profile')}
                          </Dropdown.Item>
                          <Dropdown.Item href="#">
                            <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                            {t('instructor.studentManagement.sendMessage', 'Send Message')}
                          </Dropdown.Item>
                          <Dropdown.Divider />
                          <Dropdown.Item href="#" className="text-danger">
                            {t('instructor.studentManagement.removeFromCourse', 'Remove from Course')}
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    {t('instructor.studentManagement.noStudents', 'No students found matching your criteria')}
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

export default InstructorStudentManagement;
