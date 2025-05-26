import React, {useState, useCallback} from 'react';
import { Card, Row, Col, Form, Button, Table, Badge, Dropdown, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faChartLine, 
  faFileInvoiceDollar, 
  faCalendarAlt, 
  faDownload, 
  faFilter, 
  faExclamationTriangle, 
  faCheckCircle, 
  faTimesCircle,
  faSync
} from '@fortawesome/free-solid-svg-icons';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const BillingAnalytics = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)),
    endDate: new Date()
  });
  
  const [selectedMetric, setSelectedMetric] = useState('mrr');
  const [selectedPlan, setSelectedPlan] = useState('all');
  
  const metrics = [
    { id: 'mrr', name: 'Monthly Recurring Revenue', value: '$48,294', change: '+12.5%', trend: 'up' },
    { id: 'arr', name: 'Annual Recurring Revenue', value: '$579,528', change: '+15.2%', trend: 'up' },
    { id: 'ltv', name: 'Customer Lifetime Value', value: '$1,842', change: '+5.7%', trend: 'up' },
    { id: 'arpu', name: 'Average Revenue Per User', value: '$79', change: '+3.2%', trend: 'up' },
    { id: 'churn', name: 'Churn Rate', value: '2.4%', change: '-0.8%', trend: 'down' },
    { id: 'cac', name: 'Customer Acquisition Cost', value: '$142', change: '-5.3%', trend: 'down' }
  ];
  
  const plans = [
    { id: 'all', name: 'All Plans' },
    { id: 'free', name: 'Free' },
    { id: 'basic', name: 'Basic' },
    { id: 'professional', name: 'Professional' },
    { id: 'enterprise', name: 'Enterprise' }
  ];
  
  const recentTransactions = [
    { id: 'T12345', customer: 'John Smith', plan: 'Professional', amount: '$79.00', date: '2025-05-16', status: 'success' },
    { id: 'T12344', customer: 'Sarah Johnson', plan: 'Enterprise', amount: '$199.00', date: '2025-05-16', status: 'success' },
    { id: 'T12343', customer: 'Michael Brown', plan: 'Basic', amount: '$29.00', date: '2025-05-15', status: 'success' },
    { id: 'T12342', customer: 'Emily Davis', plan: 'Professional', amount: '$79.00', date: '2025-05-15', status: 'failed' },
    { id: 'T12341', customer: 'Robert Wilson', plan: 'Basic', amount: '$29.00', date: '2025-05-14', status: 'success' },
    { id: 'T12340', customer: 'Jennifer Lee', plan: 'Enterprise', amount: '$199.00', date: '2025-05-14', status: 'success' },
    { id: 'T12339', customer: 'David Miller', plan: 'Professional', amount: '$79.00', date: '2025-05-13', status: 'success' },
    { id: 'T12338', customer: 'Lisa Anderson', plan: 'Basic', amount: '$29.00', date: '2025-05-13', status: 'refunded' }
  ];
  
  const handleDateChange = (dates) => {
    const [start, end] = dates;
    setDateRange({
      startDate: start,
      endDate: end
    });
  };
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'success':
        return <Badge bg="success"><FontAwesomeIcon icon={faCheckCircle} className="me-1" /> Successful</Badge>;
      case 'failed':
        return <Badge bg="danger"><FontAwesomeIcon icon={faTimesCircle} className="me-1" /> Failed</Badge>;
      case 'refunded':
        return <Badge bg="warning"><FontAwesomeIcon icon={faExclamationTriangle} className="me-1" /> Refunded</Badge>;
      default:
        return <Badge bg="secondary">Unknown</Badge>;
    }
  };
  
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>Billing Analytics</h4>
        <div>
          <Button variant="outline-secondary" className="me-2">
            <FontAwesomeIcon icon={faDownload} className="me-2" />
            Export Report
          </Button>
          <Button variant="outline-primary">
            <FontAwesomeIcon icon={faSync} className="me-2" />
            Refresh Data
          </Button>
        </div>
      </div>
      
      <Row className="mb-4">
        <Col lg={8}>
          <Card className="shadow h-100">
            <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">Revenue Metrics</h6>
              <div className="d-flex">
                <Form.Group className="me-3 mb-0">
                  <DatePicker
                    selected={dateRange.startDate}
                    onChange={handleDateChange}
                    startDate={dateRange.startDate}
                    endDate={dateRange.endDate}
                    selectsRange
                    className="form-control"
                    dateFormat="MMM d, yyyy"
                  />
                </Form.Group>
                <Dropdown>
                  <Dropdown.Toggle variant="outline-secondary" id="plan-filter">
                    <FontAwesomeIcon icon={faFilter} className="me-2" />
                    {plans.find(p => p.id === selectedPlan)?.name}
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    {plans.map(plan => (
                      <Dropdown.Item 
                        key={plan.id} 
                        active={selectedPlan === plan.id}
                        onClick={() => setSelectedPlan(plan.id)}
                      >
                        {plan.name}
                      </Dropdown.Item>
                    ))}
                  </Dropdown.Menu>
                </Dropdown>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="chart-area" style={{ height: '300px' }}>
                <Alert variant="info">
                  Revenue chart for {metrics.find(m => m.id === selectedMetric)?.name} would be displayed here.
                  This would show trends over time from {dateRange.startDate?.toLocaleDateString()} to {dateRange.endDate?.toLocaleDateString()}.
                </Alert>
              </div>
              <div className="d-flex justify-content-center mt-3">
                {metrics.map(metric => (
                  <Button
                    key={metric.id}
                    variant={selectedMetric === metric.id ? 'primary' : 'outline-secondary'}
                    className="mx-1"
                    onClick={() => setSelectedMetric(metric.id)}
                  >
                    {metric.id.toUpperCase()}
                  </Button>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4}>
          <Card className="shadow h-100">
            <Card.Header className="py-3">
              <h6 className="m-0 font-weight-bold text-primary">Key Metrics</h6>
            </Card.Header>
            <Card.Body className="p-0">
              <ListGroup variant="flush">
                {metrics.map(metric => (
                  <ListGroup.Item key={metric.id} className="d-flex justify-content-between align-items-center p-3">
                    <div>
                      <div className="small text-muted">{metric.name}</div>
                      <div className="h5 mb-0">{metric.value}</div>
                    </div>
                    <div className={`text-${metric.trend === 'up' ? (metric.id === 'churn' || metric.id === 'cac' ? 'danger' : 'success') : (metric.id === 'churn' || metric.id === 'cac' ? 'success' : 'danger')}`}>
                      {metric.change}
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row>
        <Col lg={6}>
          <Card className="shadow mb-4">
            <Card.Header className="py-3">
              <h6 className="m-0 font-weight-bold text-primary">Revenue by Plan</h6>
            </Card.Header>
            <Card.Body>
              <div className="chart-pie mb-4" style={{ height: '250px' }}>
                <Alert variant="info">
                  Pie chart showing revenue distribution across subscription plans would be displayed here.
                </Alert>
              </div>
              <div className="mt-4 text-center small">
                <span className="me-2">
                  <i className="fas fa-circle text-primary"></i> Basic (22%)
                </span>
                <span className="me-2">
                  <i className="fas fa-circle text-success"></i> Professional (48%)
                </span>
                <span className="me-2">
                  <i className="fas fa-circle text-info"></i> Enterprise (30%)
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={6}>
          <Card className="shadow mb-4">
            <Card.Header className="py-3">
              <h6 className="m-0 font-weight-bold text-primary">Subscription Growth</h6>
            </Card.Header>
            <Card.Body>
              <div className="chart-area mb-4" style={{ height: '250px' }}>
                <Alert variant="info">
                  Line chart showing subscription growth over time would be displayed here.
                </Alert>
              </div>
              <div className="mt-4 text-center small">
                <span className="me-2">
                  <i className="fas fa-circle text-primary"></i> New Subscriptions
                </span>
                <span className="me-2">
                  <i className="fas fa-circle text-danger"></i> Cancellations
                </span>
                <span className="me-2">
                  <i className="fas fa-circle text-success"></i> Net Growth
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Card className="shadow mb-4">
        <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
          <h6 className="m-0 font-weight-bold text-primary">Recent Transactions</h6>
          <Button variant="outline-primary" size="sm">
            View All Transactions
          </Button>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Customer</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentTransactions.map(transaction => (
                <tr key={transaction.id}>
                  <td>{transaction.id}</td>
                  <td>{transaction.customer}</td>
                  <td>{transaction.plan}</td>
                  <td>{transaction.amount}</td>
                  <td>{transaction.date}</td>
                  <td>{getStatusBadge(transaction.status)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </>
  );
};

// Custom ListGroup component for the metrics
const ListGroup = ({ children, variant }) => {
  return (
    <div className={`list-group ${variant === 'flush' ? 'list-group-flush' : ''}`}>
      {children}
    </div>
  );
};

ListGroup.Item = ({ children, className }) => {
  return (
    <div className={`list-group-item ${className}`}>
      {children}
    </div>
  );
};

export default BillingAnalytics;
