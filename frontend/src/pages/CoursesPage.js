import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, InputGroup } from 'react-bootstrap';
import { FaPlus, FaSearch, FaFilter, FaEllipsisV, FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Simulate loading courses data
    setTimeout(() => {
      setCourses([
        {
          id: 1,
          title: 'Complete Web Development Bootcamp',
          description: 'Learn HTML, CSS, JavaScript, React, Node.js and more',
          students: 1245,
          revenue: 24900,
          status: 'published',
          lastUpdated: '2025-05-01',
          image: 'https://picsum.photos/300/200'
        },
        {
          id: 2,
          title: 'Digital Marketing Masterclass',
          description: 'Learn SEO, social media marketing, email marketing and more',
          students: 876,
          revenue: 17520,
          status: 'published',
          lastUpdated: '2025-04-15',
          image: 'https://picsum.photos/300/200'
        },
        {
          id: 3,
          title: 'Mobile App Development with Flutter',
          description: 'Build cross-platform mobile apps with Flutter and Dart',
          students: 0,
          revenue: 0,
          status: 'draft',
          lastUpdated: '2025-05-10',
          image: 'https://picsum.photos/300/200'
        }
      ]);
      setLoading(false);
    }, 1000);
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
    </Container>
  );
};

export default CoursesPage;
