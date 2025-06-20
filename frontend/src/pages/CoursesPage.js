import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, InputGroup, Spinner, Alert } from 'react-bootstrap';
import { FaPlus, FaSearch, FaFilter, FaEllipsisV, FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get('/api/courses');
        setCourses(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching courses:', err);
        setError('Failed to load courses. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchCourses();
  }, []);

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch(status) {
      case 'published':
        return <Badge bg="success">Published</Badge>;
      case 'draft':
        return <Badge bg="secondary">Draft</Badge>;
      default:
        return <Badge bg="info">{status}</Badge>;
    }
  };

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Courses</h1>
        <Link to="/courses/create">
          <Button variant="primary">
            <FaPlus className="me-2" /> Create New Course
          </Button>
        </Link>
      </div>
      
      {/* Display error message if there's an error */}
      {error && (
        <Alert variant="danger" className="my-3">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <div className="d-flex justify-content-end">
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline-danger"
            >
              Retry
            </Button>
          </div>
        </Alert>
      )}
      
      {/* Display loading spinner when loading */}
      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-2">Loading courses...</p>
        </div>
      ) : (
        <>
          <Row className="mb-4">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
        <Col md={6} className="d-flex justify-content-end">
          <Button variant="outline-secondary" className="me-2">
            <FaFilter className="me-2" /> Filter
          </Button>
          <div className="dropdown">
            <Button variant="outline-secondary" id="dropdown-basic">
              <FaEllipsisV />
            </Button>
          </div>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading courses...</p>
        </div>
      ) : filteredCourses.length > 0 ? (
        <Row>
          {filteredCourses.map((course) => (
            <Col lg={4} md={6} className="mb-4" key={course.id}>
              <Card className="h-100 shadow-sm">
                <div className="position-relative">
                  <Card.Img variant="top" src={course.image} />
                  <div className="position-absolute top-0 end-0 m-2">
                    {getStatusBadge(course.status)}
                  </div>
                </div>
                <Card.Body>
                  <Card.Title>{course.title}</Card.Title>
                  <Card.Text>{course.description}</Card.Text>
                  <div className="d-flex justify-content-between mb-3">
                    <div>
                      <small className="text-muted">Students</small>
                      <div className="fw-bold">{course.students}</div>
                    </div>
                    <div>
                      <small className="text-muted">Revenue</small>
                      <div className="fw-bold">${course.revenue}</div>
                    </div>
                    <div>
                      <small className="text-muted">Updated</small>
                      <div className="fw-bold">{new Date(course.lastUpdated).toLocaleDateString()}</div>
                    </div>
                  </div>
                </Card.Body>
                <Card.Footer className="bg-white border-top-0">
                  <div className="d-flex justify-content-between">
                    <Button variant="outline-primary" size="sm">
                      <FaEye className="me-1" /> Preview
                    </Button>
                    <Button variant="outline-secondary" size="sm">
                      <FaEdit className="me-1" /> Edit
                    </Button>
                    <Button variant="outline-danger" size="sm">
                      <FaTrash className="me-1" /> Delete
                    </Button>
                  </div>
                </Card.Footer>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <div className="text-center py-5">
          <div className="mb-4">
            <img 
              src="https://picsum.photos/150" 
              alt="No courses" 
              style={{ opacity: 0.5 }}
            />
          </div>
          <h3>No courses found</h3>
          <p className="text-muted">
            {searchTerm ? 
              `No courses match "${searchTerm}". Try a different search term.` : 
              "You haven't created any courses yet. Click the button above to create your first course."}
          </p>
          {!searchTerm && (
            <Link to="/courses/create">
              <Button variant="primary">
                <FaPlus className="me-2" /> Create New Course
              </Button>
            </Link>
          )}
        </div>
      )}
        </>
      )}
    </Container>
  );
};

export default CoursesPage;
