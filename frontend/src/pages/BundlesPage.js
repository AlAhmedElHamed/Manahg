import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, InputGroup } from 'react-bootstrap';
import { FaPlus, FaSearch, FaFilter, FaEllipsisV, FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const BundlesPage = () => {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Simulate loading bundles data
    setTimeout(() => {
      setBundles([
        {
          id: 1,
          title: 'Web Development Complete Package',
          description: 'Includes 3 courses: HTML/CSS, JavaScript, and React',
          courses: 3,
          students: 532,
          revenue: 15960,
          status: 'published',
          lastUpdated: '2025-05-05',
          image: 'https://picsum.photos/300/200'
        },
        {
          id: 2,
          title: 'Digital Marketing Bundle',
          description: 'Includes 4 courses: SEO, Social Media, Email Marketing, and Analytics',
          courses: 4,
          students: 218,
          revenue: 8720,
          status: 'published',
          lastUpdated: '2025-04-20',
          image: 'https://picsum.photos/300/200'
        },
        {
          id: 3,
          title: 'Mobile Development Starter Pack',
          description: 'Includes 2 courses: Flutter and React Native',
          courses: 2,
          students: 0,
          revenue: 0,
          status: 'draft',
          lastUpdated: '2025-05-11',
          image: 'https://picsum.photos/300/200'
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredBundles = bundles.filter(bundle => 
    bundle.title.toLowerCase().includes(searchTerm.toLowerCase())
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
        <h1 className="mb-0">Course Bundles</h1>
        <Link to="/bundles/create">
          <Button variant="primary">
            <FaPlus className="me-2" /> Create New Bundle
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
              placeholder="Search bundles..."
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
          <p className="mt-3">Loading bundles...</p>
        </div>
      ) : filteredBundles.length > 0 ? (
        <Row>
          {filteredBundles.map((bundle) => (
            <Col lg={4} md={6} className="mb-4" key={bundle.id}>
              <Card className="h-100 shadow-sm">
                <div className="position-relative">
                  <Card.Img variant="top" src={bundle.image} />
                  <div className="position-absolute top-0 end-0 m-2">
                    {getStatusBadge(bundle.status)}
                  </div>
                </div>
                <Card.Body>
                  <Card.Title>{bundle.title}</Card.Title>
                  <Card.Text>{bundle.description}</Card.Text>
                  <div className="d-flex justify-content-between mb-3">
                    <div>
                      <small className="text-muted">Courses</small>
                      <div className="fw-bold">{bundle.courses}</div>
                    </div>
                    <div>
                      <small className="text-muted">Students</small>
                      <div className="fw-bold">{bundle.students}</div>
                    </div>
                    <div>
                      <small className="text-muted">Revenue</small>
                      <div className="fw-bold">${bundle.revenue}</div>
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
              alt="No bundles" 
              style={{ opacity: 0.5 }}
            />
          </div>
          <h3>No bundles found</h3>
          <p className="text-muted">
            {searchTerm ? 
              `No bundles match "${searchTerm}". Try a different search term.` : 
              "You haven't created any course bundles yet. Click the button above to create your first bundle."}
          </p>
          {!searchTerm && (
            <Link to="/bundles/create">
              <Button variant="primary">
                <FaPlus className="me-2" /> Create New Bundle
              </Button>
            </Link>
          )}
        </div>
      )}
    </Container>
  );
};

export default BundlesPage;
