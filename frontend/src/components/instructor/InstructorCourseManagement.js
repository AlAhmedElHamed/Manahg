import React, { useState, useEffect } from 'react';
import instructorCourseService from '../../services/instructorCourseService';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Badge, Tabs, Tab } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEdit, 
  faTrash, 
  faPlus, 
  faEye, 
  faSearch, 
  faFilter,
  faSort,
  faFileExport,
  faFileImport
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './InstructorCourseManagement.css';

/**
 * InstructorCourseManagement component
 * 
 * Allows instructors to manage their courses, including creating, editing,
 * and organizing course content.
 * 
 * @component
 * @returns {JSX.Element} The rendered InstructorCourseManagement component
 */
const InstructorCourseManagement = () => {
  const { t } = useTranslation('courses');
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [activeTab, setActiveTab] = useState('active');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load instructor courses
  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await instructorCourseService.getInstructorCourses();
      
      if (response.success) {
        setCourses(response.data.courses || []);
      } else {
        // Use fallback data if API fails
        setCourses(response.data.courses || []);
        if (response.error) {
          setError(`API unavailable: ${response.error}. Showing sample data.`);
        }
      }
    } catch (err) {
      setError('Failed to load courses');
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (e) => {
    setFilterStatus(e.target.value);
  };

  const handleAddCourse = () => {
    setCurrentCourse({
      id: null,
      title: '',
      description: '',
      status: 'draft',
      students: 0,
      lastUpdated: new Date().toISOString().split('T')[0],
      rating: 0,
      modules: 0,
      duration: '0 hours'
    });
    setShowModal(true);
  };

  const handleEditCourse = (course) => {
    setCurrentCourse(course);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCurrentCourse(null);
  };

  const handleSaveCourse = async () => {
    try {
      setError(null);
      let response;
      
      if (currentCourse.id) {
        // Update existing course
        response = await instructorCourseService.saveCourseBuilder(currentCourse.id, currentCourse);
      } else {
        // Create new course - using course builder service
        response = await instructorCourseService.saveCourseBuilder('new', currentCourse);
      }
      
      if (response.success) {
        await fetchCourses(); // Refresh the courses list
        handleCloseModal();
      } else {
        setError(`Failed to save course: ${response.error}`);
      }
    } catch (err) {
      setError('Failed to save course');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm(t('instructor.courseManagement.confirmDelete'))) {
      try {
        setError(null);
        // Note: Using unpublishCourse as a soft delete for instructor courses
        const response = await instructorCourseService.unpublishCourse(courseId);
        
        if (response.success) {
          await fetchCourses(); // Refresh the courses list
        } else {
          setError(`Failed to delete course: ${response.error}`);
        }
      } catch (err) {
        setError('Failed to delete course');
      }
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || course.status === filterStatus;
    const matchesTab = 
      (activeTab === 'active' && course.status !== 'archived') ||
      (activeTab === 'archived' && course.status === 'archived');
    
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
    <Container fluid className="instructor-course-management">
      <Row className="mb-4">
        <Col>
          <h2>{t('instructor.courseManagement.title')}</h2>
          <p className="text-muted">{t('instructor.courseManagement.subtitle')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('instructor.courseManagement.searchPlaceholder')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Select value={filterStatus} onChange={handleFilterChange}>
            <option value="all">{t('instructor.courseManagement.filterAll')}</option>
            <option value="published">{t('instructor.courseManagement.filterPublished')}</option>
            <option value="draft">{t('instructor.courseManagement.filterDraft')}</option>
            <option value="archived">{t('instructor.courseManagement.filterArchived')}</option>
          </Form.Select>
        </Col>
        <Col md={3} className="text-end">
          <Button variant="primary" onClick={handleAddCourse}>
            <FontAwesomeIcon icon={faPlus} className="me-2" />
            {t('instructor.courseManagement.addCourse')}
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
            <Tab eventKey="active" title={t('instructor.courseManagement.activeCourses')} />
            <Tab eventKey="archived" title={t('instructor.courseManagement.archivedCourses')} />
          </Tabs>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>{t('instructor.courseManagement.courseTitle')}</th>
                <th>{t('instructor.courseManagement.status')}</th>
                <th>{t('instructor.courseManagement.students')}</th>
                <th>{t('instructor.courseManagement.lastUpdated')}</th>
                <th>{t('instructor.courseManagement.rating')}</th>
                <th>{t('instructor.courseManagement.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.length > 0 ? (
                filteredCourses.map(course => (
                  <tr key={course.id}>
                    <td>
                      <div className="course-title">{course.title}</div>
                      <div className="course-meta">
                        {course.modules} modules | {course.duration}
                      </div>
                    </td>
                    <td>{getStatusBadge(course.status)}</td>
                    <td>{course.students}</td>
                    <td>{course.lastUpdated}</td>
                    <td>{course.rating > 0 ? course.rating : '-'}</td>
                    <td>
                      <Button variant="outline-primary" size="sm" className="me-2" title="View Course">
                        <FontAwesomeIcon icon={faEye} />
                      </Button>
                      <Button variant="outline-secondary" size="sm" className="me-2" title="Edit Course" onClick={() => handleEditCourse(course)}>
                        <FontAwesomeIcon icon={faEdit} />
                      </Button>
                      <Button variant="outline-danger" size="sm" title="Delete Course" onClick={() => handleDeleteCourse(course.id)}>
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    {t('instructor.courseManagement.noCourses')}
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Course Edit Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {currentCourse?.id 
              ? t('instructor.courseManagement.editCourse') 
              : t('instructor.courseManagement.addNewCourse')}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentCourse && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>{t('instructor.courseManagement.courseTitle')}</Form.Label>
                <Form.Control 
                  type="text" 
                  value={currentCourse.title}
                  onChange={(e) => setCurrentCourse({...currentCourse, title: e.target.value})}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>{t('instructor.courseManagement.courseDescription')}</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={3}
                  value={currentCourse.description}
                  onChange={(e) => setCurrentCourse({...currentCourse, description: e.target.value})}
                />
              </Form.Group>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>{t('instructor.courseManagement.status')}</Form.Label>
                    <Form.Select
                      value={currentCourse.status}
                      onChange={(e) => setCurrentCourse({...currentCourse, status: e.target.value})}
                    >
                      <option value="draft">{t('instructor.courseManagement.statusDraft')}</option>
                      <option value="published">{t('instructor.courseManagement.statusPublished')}</option>
                      <option value="archived">{t('instructor.courseManagement.statusArchived')}</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>{t('instructor.courseManagement.duration')}</Form.Label>
                    <Form.Control 
                      type="text" 
                      value={currentCourse.duration}
                      onChange={(e) => setCurrentCourse({...currentCourse, duration: e.target.value})}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>{t('instructor.courseManagement.modules')}</Form.Label>
                    <Form.Control 
                      type="number" 
                      value={currentCourse.modules}
                      onChange={(e) => setCurrentCourse({...currentCourse, modules: parseInt(e.target.value) || 0})}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            {t('common.cancel')}
          </Button>
          <Button variant="primary" onClick={handleSaveCourse}>
            {t('common.save')}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default InstructorCourseManagement;
