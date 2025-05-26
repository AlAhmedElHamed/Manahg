import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Card, Button, Badge, Form, InputGroup } from 'react-bootstrap';
import { FaPlus, FaSearch, FaFilter, FaEllipsisV, FaEye, FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const OffersPage = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Simulate loading offers data
    setTimeout(() => {
      setOffers([
        {
          id: 1,
          title: 'Summer Sale Bundle',
          description: 'Special discount on all web development courses',
          type: 'bundle',
          discount: 30,
          status: 'active',
          startDate: '2025-06-01',
          endDate: '2025-08-31',
          sales: 124,
          revenue: 4960,
          image: 'https://picsum.photos/300/200'
        },
        {
          id: 2,
          title: 'New Student Discount',
          description: '50% off your first course purchase',
          type: 'coupon',
          discount: 50,
          status: 'active',
          startDate: '2025-01-01',
          endDate: '2025-12-31',
          sales: 287,
          revenue: 8610,
          image: 'https://picsum.photos/300/200'
        },
        {
          id: 3,
          title: 'Black Friday Special',
          description: 'All courses at a special price for Black Friday',
          type: 'sale',
          discount: 40,
          status: 'scheduled',
          startDate: '2025-11-25',
          endDate: '2025-12-01',
          sales: 0,
          revenue: 0,
          image: 'https://picsum.photos/300/200'
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredOffers = offers.filter(offer => 
    offer.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch(status) {
      case 'active':
        return <Badge bg="success">Active</Badge>;
      case 'scheduled':
        return <Badge bg="info">Scheduled</Badge>;
      case 'expired':
        return <Badge bg="secondary">Expired</Badge>;
      default:
        return <Badge bg="info">{status}</Badge>;
    }
  };

  const getTypeBadge = (type) => {
    switch(type) {
      case 'bundle':
        return <Badge bg="primary">Bundle</Badge>;
      case 'coupon':
        return <Badge bg="warning" text="dark">Coupon</Badge>;
      case 'sale':
        return <Badge bg="danger">Sale</Badge>;
      default:
        return <Badge bg="info">{type}</Badge>;
    }
  };

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Offers & Promotions</h1>
        <Link to="/offers/create">
          <Button variant="primary">
            <FaPlus className="me-2" /> Create New Offer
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
              placeholder="Search offers..."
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

      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>5</h3>
            <p className="text-muted mb-0">Active Offers</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>$13,570</h3>
            <p className="text-muted mb-0">Total Revenue</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>411</h3>
            <p className="text-muted mb-0">Total Sales</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>32%</h3>
            <p className="text-muted mb-0">Avg. Discount</p>
          </Card>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading offers...</p>
        </div>
      ) : filteredOffers.length > 0 ? (
        <Row>
          {filteredOffers.map((offer) => (
            <Col lg={4} md={6} className="mb-4" key={offer.id}>
              <Card className="h-100 shadow-sm">
                <div className="position-relative">
                  <Card.Img variant="top" src={offer.image} />
                  <div className="position-absolute top-0 end-0 m-2">
                    {getStatusBadge(offer.status)}
                  </div>
                  <div className="position-absolute top-0 start-0 m-2">
                    {getTypeBadge(offer.type)}
                  </div>
                </div>
                <Card.Body>
                  <Card.Title>{offer.title}</Card.Title>
                  <Card.Text>{offer.description}</Card.Text>
                  <div className="mb-3">
                    <Badge bg="light" text="dark" className="me-2 p-2">
                      <strong>{offer.discount}% Off</strong>
                    </Badge>
                    <small className="text-muted">
                      {new Date(offer.startDate).toLocaleDateString()} - {new Date(offer.endDate).toLocaleDateString()}
                    </small>
                  </div>
                  <div className="d-flex justify-content-between">
                    <div>
                      <small className="text-muted">Sales</small>
                      <div className="fw-bold">{offer.sales}</div>
                    </div>
                    <div>
                      <small className="text-muted">Revenue</small>
                      <div className="fw-bold">${offer.revenue}</div>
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
              alt="No offers" 
              style={{ opacity: 0.5 }}
            />
          </div>
          <h3>No offers found</h3>
          <p className="text-muted">
            {searchTerm ? 
              `No offers match "${searchTerm}". Try a different search term.` : 
              "You haven't created any offers yet. Click the button above to create your first offer."}
          </p>
          {!searchTerm && (
            <Link to="/offers/create">
              <Button variant="primary">
                <FaPlus className="me-2" /> Create New Offer
              </Button>
            </Link>
          )}
        </div>
      )}
    </Container>
  );
};

export default OffersPage;
