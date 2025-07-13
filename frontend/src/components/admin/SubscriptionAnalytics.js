import React, {useState, useEffect, useCallback} from 'react';
import { Container, Row, Col, Card, Table, Badge, Spinner, Alert, Form, Button } from 'react-bootstrap';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../../utils/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faMoneyBillWave, faChartLine, faCalendarAlt, faExclamationTriangle, faDownload } from '@fortawesome/free-solid-svg-icons';

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

const SubscriptionAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalSubscribers: 0,
    activeSubscribers: 0,
    monthlyRevenue: 0,
    annualRevenue: 0,
    totalRevenue: 0,
    conversionRate: 0,
    churnRate: 0,
    averageSubscriptionValue: 0
  });
  const [tierDistribution, setTierDistribution] = useState([]);
  const [revenueData, setRevenueData] = useState({});
  const [subscriberData, setSubscriberData] = useState({});
  const [dateRange, setDateRange] = useState('month'); // month, quarter, year
  const [topCoupons, setTopCoupons] = useState([]);
  const [recentSubscriptions, setRecentSubscriptions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // In a real implementation, these would be actual API calls
        // For this demo, we'll simulate the data
        
        // Simulate API call for summary stats
        setTimeout(() => {
          setStats({
            totalSubscribers: 1248,
            activeSubscribers: 1156,
            monthlyRevenue: 28750,
            annualRevenue: 345000,
            totalRevenue: 373750,
            conversionRate: 8.5,
            churnRate: 2.3,
            averageSubscriptionValue: 89.50
          });
          
          // Simulate tier distribution
          setTierDistribution([
            { name: 'Free', count: 850, percentage: 42 },
            { name: 'Basic', count: 620, percentage: 31 },
            { name: 'Professional', count: 450, percentage: 22 },
            { name: 'Enterprise', count: 100, percentage: 5 }
          ]);
          
          // Simulate revenue data for chart
          setRevenueData({
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
              {
                label: 'Monthly Revenue',
                data: [24500, 26200, 27800, 28100, 28400, 28750],
                borderColor: 'rgba(54, 162, 235, 1)',
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                fill: true
              },
              {
                label: 'Annual Revenue',
                data: [295000, 310000, 325000, 330000, 338000, 345000],
                borderColor: 'rgba(255, 99, 132, 1)',
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
                fill: true
              }
            ]
          });
          
          // Simulate subscriber data for chart
          setSubscriberData({
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
              {
                label: 'New Subscribers',
                data: [120, 145, 132, 150, 165, 178],
                backgroundColor: 'rgba(75, 192, 192, 0.6)'
              },
              {
                label: 'Churned Subscribers',
                data: [15, 18, 22, 19, 24, 28],
                backgroundColor: 'rgba(255, 99, 132, 0.6)'
              }
            ]
          });
          
          // Simulate top coupons
          setTopCoupons([
            { code: 'SUMMER25', uses: 145, revenue: 12500, discountValue: 25, type: 'percentage' },
            { code: 'WELCOME20', uses: 120, revenue: 9800, discountValue: 20, type: 'percentage' },
            { code: 'FLASH50', uses: 85, revenue: 7200, discountValue: 50, type: 'percentage' },
            { code: 'LOYALTY15', uses: 65, revenue: 5400, discountValue: 15, type: 'percentage' },
            { code: 'FRIEND10', uses: 45, revenue: 3800, discountValue: 10, type: 'percentage' }
          ]);
          
          // Simulate recent subscriptions
          setRecentSubscriptions([
            { id: 'SUB12345', user: 'john.doe@example.com', tier: 'Professional', price: 99, date: '2025-05-16', status: 'active' },
            { id: 'SUB12344', user: 'jane.smith@example.com', tier: 'Basic', price: 29, date: '2025-05-15', status: 'active' },
            { id: 'SUB12343', user: 'robert.johnson@example.com', tier: 'Enterprise', price: 299, date: '2025-05-15', status: 'active' },
            { id: 'SUB12342', user: 'sarah.williams@example.com', tier: 'Basic', price: 29, date: '2025-05-14', status: 'active' },
            { id: 'SUB12341', user: 'michael.brown@example.com', tier: 'Professional', price: 99, date: '2025-05-14', status: 'active' },
            { id: 'SUB12340', user: 'emily.davis@example.com', tier: 'Basic', price: 29, date: '2025-05-13', status: 'canceled' },
            { id: 'SUB12339', user: 'david.miller@example.com', tier: 'Professional', price: 99, date: '2025-05-13', status: 'active' },
            { id: 'SUB12338', user: 'jennifer.wilson@example.com', tier: 'Enterprise', price: 299, date: '2025-05-12', status: 'active' },
            { id: 'SUB12337', user: 'james.taylor@example.com', tier: 'Basic', price: 29, date: '2025-05-12', status: 'active' },
            { id: 'SUB12336', user: 'lisa.anderson@example.com', tier: 'Professional', price: 99, date: '2025-05-11', status: 'canceled' }
          ]);
          
          setLoading(false);
        }, 1000);
        
      } catch (err) {
        console.error('Error fetching subscription analytics:', err);
        setError('Failed to load subscription analytics');
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange]);

  const handleExportData = () => {
    // In a real implementation, this would generate a CSV or Excel file
    alert('Data export functionality would be implemented here');
  };

  const renderSummaryCards = () => {
    return (
      <Row>
        <Col md={3} sm={6} className="mb-4">
          <Card className="h-100 border-left-primary shadow">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                    Total Subscribers
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.totalSubscribers.toLocaleString()}
                  </div>
                </div>
                <div className="col-auto">
                  <FontAwesomeIcon icon={faUsers} size="2x" className="text-gray-300" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-4">
          <Card className="h-100 border-left-success shadow">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                    Monthly Revenue
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    ${stats.monthlyRevenue.toLocaleString()}
                  </div>
                </div>
                <div className="col-auto">
                  <FontAwesomeIcon icon={faMoneyBillWave} size="2x" className="text-gray-300" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-4">
          <Card className="h-100 border-left-info shadow">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                    Conversion Rate
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.conversionRate}%
                  </div>
                </div>
                <div className="col-auto">
                  <FontAwesomeIcon icon={faChartLine} size="2x" className="text-gray-300" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-4">
          <Card className="h-100 border-left-warning shadow">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                    Churn Rate
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.churnRate}%
                  </div>
                </div>
                <div className="col-auto">
                  <FontAwesomeIcon icon={faExclamationTriangle} size="2x" className="text-gray-300" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  };

  const renderCharts = () => {
    return (
      <Row>
        <Col lg={8} className="mb-4">
          <Card className="shadow">
            <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">Revenue Overview</h6>
              <div className="dropdown no-arrow">
                <Form.Select 
                  size="sm"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                >
                  <option value="month">Last Month</option>
                  <option value="quarter">Last Quarter</option>
                  <option value="year">Last Year</option>
                </Form.Select>
              </div>
            </Card.Header>
            <Card.Body>
              <div className="chart-area">
                <Line 
                  data={revenueData} 
                  options={{
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: true,
                        position: 'top'
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        grid: {
                          color: "rgba(0, 0, 0, 0.05)"
                        }
                      },
                      x: {
                        grid: {
                          display: false
                        }
                      }
                    }
                  }}
                  height={300}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4} className="mb-4">
          <Card className="shadow">
            <Card.Header className="py-3">
              <h6 className="m-0 font-weight-bold text-primary">Tier Distribution</h6>
            </Card.Header>
            <Card.Body>
              <div className="chart-pie pt-4">
                <Pie 
                  data={{
                    labels: tierDistribution.map(tier => tier.name),
                    datasets: [
                      {
                        data: tierDistribution.map(tier => tier.count),
                        backgroundColor: [
                          'rgba(78, 115, 223, 0.6)',
                          'rgba(28, 200, 138, 0.6)',
                          'rgba(54, 185, 204, 0.6)',
                          'rgba(246, 194, 62, 0.6)'
                        ],
                        hoverBackgroundColor: [
                          'rgba(78, 115, 223, 0.9)',
                          'rgba(28, 200, 138, 0.9)',
                          'rgba(54, 185, 204, 0.9)',
                          'rgba(246, 194, 62, 0.9)'
                        ],
                        hoverBorderColor: "rgba(234, 236, 244, 1)",
                      }
                    ]
                  }}
                  options={{
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: true,
                        position: 'bottom'
                      }
                    }
                  }}
                  height={260}
                />
              </div>
              <div className="mt-4 text-center small">
                {tierDistribution.map((tier, index) => (
                  <span key={index} className="me-2">
                    <i className={`fas fa-circle text-${index === 0 ? 'primary' : index === 1 ? 'success' : index === 2 ? 'info' : 'warning'}`}></i> {tier.name} ({tier.percentage}%)
                  </span>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  };

  const renderSubscriberChart = () => {
    return (
      <Row>
        <Col lg={12} className="mb-4">
          <Card className="shadow">
            <Card.Header className="py-3">
              <h6 className="m-0 font-weight-bold text-primary">Subscriber Growth</h6>
            </Card.Header>
            <Card.Body>
              <div className="chart-bar">
                <Bar 
                  data={subscriberData}
                  options={{
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: true,
                        position: 'top'
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        grid: {
                          color: "rgba(0, 0, 0, 0.05)"
                        }
                      },
                      x: {
                        grid: {
                          display: false
                        }
                      }
                    }
                  }}
                  height={300}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  };

  const renderTopCoupons = () => {
    return (
      <Row>
        <Col lg={6} className="mb-4">
          <Card className="shadow">
            <Card.Header className="py-3">
              <h6 className="m-0 font-weight-bold text-primary">Top Performing Coupons</h6>
            </Card.Header>
            <Card.Body>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Uses</th>
                    <th>Revenue</th>
                    <th>Discount</th>
                  </tr>
                </thead>
                <tbody>
                  {topCoupons.map((coupon, index) => (
                    <tr key={index}>
                      <td><strong>{coupon.code}</strong></td>
                      <td>{coupon.uses}</td>
                      <td>${coupon.revenue.toLocaleString()}</td>
                      <td>
                        {coupon.type === 'percentage' ? 
                          `${coupon.discountValue}%` : 
                          `$${coupon.discountValue}`
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={6} className="mb-4">
          <Card className="shadow">
            <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">Recent Subscriptions</h6>
              <Button variant="outline-primary" size="sm" onClick={handleExportData}>
                <FontAwesomeIcon icon={faDownload} className="me-1" /> Export
              </Button>
            </Card.Header>
            <Card.Body>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Tier</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSubscriptions.map((sub, index) => (
                    <tr key={index}>
                      <td>{sub.id}</td>
                      <td>{sub.user}</td>
                      <td>{sub.tier}</td>
                      <td>${sub.price}</td>
                      <td>
                        <Badge bg={sub.status === 'active' ? 'success' : 'danger'}>
                          {sub.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  };

  if (loading) {
    return (
      <Container className="text-center my-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading subscription analytics...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger">
          <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="my-4">
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Subscription Analytics</h1>
        <div>
          <Button variant="primary" className="me-2">
            <FontAwesomeIcon icon={faCalendarAlt} className="me-2" />
            Date Range
          </Button>
          <Button variant="success" onClick={handleExportData}>
            <FontAwesomeIcon icon={faDownload} className="me-2" />
            Export Report
          </Button>
        </div>
      </div>
      
      {renderSummaryCards()}
      {renderCharts()}
      {renderSubscriberChart()}
      {renderTopCoupons()}
    </Container>
  );
};

export default SubscriptionAnalytics;
