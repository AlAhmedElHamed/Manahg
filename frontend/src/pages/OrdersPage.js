import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Table, Button, Badge, Form, InputGroup, Card } from 'react-bootstrap';
import { FaSearch, FaFilter, FaDownload, FaEye } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [ordersPerPage] = useState(10);

  
const paginate = useCallback((pageNumber) => {
    setCurrentPage(pageNumber);
  }, []);

  const getStatusBadge = useCallback((status) => {
    switch(status) {
      case 'completed':
        return <Badge bg="success">Completed</Badge>;
      case 'pending':
        return <Badge bg="warning" text="dark">Pending</Badge>;
      case 'refunded':
        return <Badge bg="danger">Refunded</Badge>;
      default:
        return <Badge bg="info">{status}</Badge>;
    }
  }, []);

  useEffect(() => {
    // Simulate loading orders data
    setTimeout(() => {
      const dummyOrders = [];
      for (let i = 1; i <= 25; i++) {
        dummyOrders.push({
          id: `ORD-${1000 + i}`,
          customer: `Customer ${i}`,
          email: `customer${i}@example.com`,
          date: new Date(2025, 4, Math.floor(Math.random() * 12) + 1).toISOString(),
          amount: Math.floor(Math.random() * 500) + 50,
          status: ['completed', 'pending', 'refunded'][Math.floor(Math.random() * 3)],
          items: Math.floor(Math.random() * 3) + 1,
          paymentMethod: ['Credit Card', 'PayPal', 'Bank Transfer'][Math.floor(Math.random() * 3)]
        });
      }
      setOrders(dummyOrders);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredOrders = orders.filter(order => 
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get current orders
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);

  // Change page
  

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Orders</h1>
        <Button variant="outline-primary">
          <FaDownload className="me-2" /> Export Orders
        </Button>
      </div>

      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              placeholder="Search by order ID, customer name, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={6} className="d-flex justify-content-end">
          <Button variant="outline-secondary">
            <FaFilter className="me-2" /> Filter
          </Button>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>$12,450</h3>
            <p className="text-muted mb-0">Total Revenue</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>245</h3>
            <p className="text-muted mb-0">Total Orders</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>$50.82</h3>
            <p className="text-muted mb-0">Average Order Value</p>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center py-3">
            <h3>2.3%</h3>
            <p className="text-muted mb-0">Refund Rate</p>
          </Card>
        </Col>
      </Row>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading orders...</p>
        </div>
      ) : filteredOrders.length > 0 ? (
        <>
          <div className="table-responsive">
            <Table hover className="align-middle">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Items</th>
                  <th>Payment Method</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>
                      <div>{order.customer}</div>
                      <small className="text-muted">{order.email}</small>
                    </td>
                    <td>{formatDate(order.date)}</td>
                    <td>${order.amount.toFixed(2)}</td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td>{order.items}</td>
                    <td>{order.paymentMethod}</td>
                    <td>
                      <Link to={`/orders/${order.id}`}>
                        <Button variant="outline-primary" size="sm">
                          <FaEye className="me-1" /> View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          
          {/* Pagination */}
          <div className="d-flex justify-content-center mt-4">
            <ul className="pagination">
              {Array.from({ length: Math.ceil(filteredOrders.length / ordersPerPage) }).map((_, index) => (
                <li key={index} className={`page-item ${currentPage === index + 1 ? 'active' : ''}`}>
                  <button onClick={() => paginate(index + 1)} className="page-link">
                    {index + 1}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <div className="text-center py-5">
          <div className="mb-4">
            <img 
              src="https://picsum.photos/150" 
              alt="No orders" 
              style={{ opacity: 0.5 }}
            />
          </div>
          <h3>No orders found</h3>
          <p className="text-muted">
            {searchTerm ? 
              `No orders match "${searchTerm}". Try a different search term.` : 
              "You don't have any orders yet. Orders will appear here once customers make purchases."}
          </p>
        </div>
      )}
    </Container>
  );
};

export default OrdersPage;
