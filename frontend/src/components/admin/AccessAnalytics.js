import React, {useState, useEffect, useCallback} from 'react';
import { Card, Row, Col, Spinner, Alert, Form, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faInfoCircle, faSync, faCalendarAlt, faUsers, faUserShield, faLock } from '@fortawesome/free-solid-svg-icons';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const AccessAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)), // 30 days ago
    endDate: new Date()
  });
  const [roleDistribution, setRoleDistribution] = useState({});
  const [permissionUsage, setPermissionUsage] = useState({});
  const [roleChangeTrend, setRoleChangeTrend] = useState({});
  const [topPermissions, setTopPermissions] = useState([]);
  const [subscriptionTierRoles, setSubscriptionTierRoles] = useState({});

  const fetchAnalyticsData = useCallback(() => {
    try {
      setLoading(true);
      
      // In a real implementation, this would be an API call
      // For this demo, we'll simulate the response
      setTimeout(() => {
        // Role distribution data
        const mockRoleDistribution = {
          labels: ['Admin', 'Instructor', 'Student', 'Manager', 'Affiliate'],
          datasets: [
            {
              label: 'Users by Role',
              data: [15, 47, 230, 28, 35],
              backgroundColor: [
                'rgba(255, 99, 132, 0.6)',
                'rgba(54, 162, 235, 0.6)',
                'rgba(75, 192, 192, 0.6)',
                'rgba(153, 102, 255, 0.6)',
                'rgba(255, 159, 64, 0.6)'
              ],
              borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)',
                'rgba(255, 159, 64, 1)'
              ],
              borderWidth: 1
            }
          ]
        };
        
        // Permission usage data
        const mockPermissionUsage = {
          labels: ['Course', 'User', 'Content', 'Analytics', 'Team', 'Funnel', 'Affiliate', 'Subscription'],
          datasets: [
            {
              label: 'Permission Usage by Category',
              data: [85, 42, 65, 38, 25, 55, 30, 20],
              backgroundColor: 'rgba(75, 192, 192, 0.6)',
              borderColor: 'rgba(75, 192, 192, 1)',
              borderWidth: 1
            }
          ]
        };
        
        // Role change trend data
        const mockRoleChangeTrend = {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [
            {
              label: 'Role Changes',
              data: [12, 19, 8, 15, 12, 8, 16, 20, 14, 10, 9, 18],
              fill: false,
              backgroundColor: 'rgba(54, 162, 235, 0.6)',
              borderColor: 'rgba(54, 162, 235, 1)',
              tension: 0.1
            },
            {
              label: 'Permission Changes',
              data: [8, 15, 12, 9, 7, 11, 15, 18, 12, 8, 11, 20],
              fill: false,
              backgroundColor: 'rgba(255, 99, 132, 0.6)',
              borderColor: 'rgba(255, 99, 132, 1)',
              tension: 0.1
            }
          ]
        };
        
        // Top permissions data
        const mockTopPermissions = [
          { name: 'view:course', count: 355, percentage: '100%' },
          { name: 'edit:profile', count: 355, percentage: '100%' },
          { name: 'enroll:course', count: 355, percentage: '100%' },
          { name: 'view:funnel', count: 310, percentage: '87%' },
          { name: 'create:content', count: 125, percentage: '35%' },
          { name: 'edit:content', count: 125, percentage: '35%' },
          { name: 'create:funnel', count: 110, percentage: '31%' },
          { name: 'edit:funnel', count: 110, percentage: '31%' },
          { name: 'view:analytics', count: 90, percentage: '25%' },
          { name: 'view:commissions', count: 35, percentage: '10%' }
        ];
        
        // Subscription tier roles data
        const mockSubscriptionTierRoles = {
          labels: ['Free', 'Basic', 'Professional', 'Enterprise'],
          datasets: [
            {
              label: 'Student',
              data: [120, 60, 35, 15],
              backgroundColor: 'rgba(75, 192, 192, 0.6)',
              stack: 'Stack 0',
            },
            {
              label: 'Instructor',
              data: [0, 0, 32, 15],
              backgroundColor: 'rgba(54, 162, 235, 0.6)',
              stack: 'Stack 0',
            },
            {
              label: 'Manager',
              data: [0, 0, 18, 10],
              backgroundColor: 'rgba(153, 102, 255, 0.6)',
              stack: 'Stack 0',
            },
            {
              label: 'Affiliate',
              data: [0, 20, 10, 5],
              backgroundColor: 'rgba(255, 159, 64, 0.6)',
              stack: 'Stack 0',
            },
            {
              label: 'Admin',
              data: [0, 0, 0, 15],
              backgroundColor: 'rgba(255, 99, 132, 0.6)',
              stack: 'Stack 0',
            }
          ]
        };
        
        setRoleDistribution(mockRoleDistribution);
        setPermissionUsage(mockPermissionUsage);
        setRoleChangeTrend(mockRoleChangeTrend);
        setTopPermissions(mockTopPermissions);
        setSubscriptionTierRoles(mockSubscriptionTierRoles);
        
        setLoading(false);
      }, 1500);
      
    } catch (err) {
      console.error('Error fetching analytics data:', err);
      setError('Failed to load analytics data');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  const handleDateRangeChange = (field, date) => {
    setDateRange({
      ...dateRange,
      [field]: date
    });
  };

  const handleApplyDateRange = () => {
    fetchAnalyticsData();
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right',
      },
      title: {
        display: true,
        text: 'User Role Distribution'
      }
    }
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Permission Usage by Category'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Role & Permission Changes Over Time'
      }
    }
  };

  const stackedBarOptions = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: 'Roles by Subscription Tier'
      },
    },
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
        beginAtZero: true
      }
    }
  };

  if (loading && !roleDistribution.labels) {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3">
          <h6 className="m-0 font-weight-bold text-primary">Access Analytics</h6>
        </Card.Header>
        <Card.Body className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-3">Loading analytics data...</p>
        </Card.Body>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="shadow mb-4">
        <Card.Header className="py-3">
          <h6 className="m-0 font-weight-bold text-primary">Access Analytics</h6>
        </Card.Header>
        <Card.Body>
          <Alert variant="danger">
            <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
            {error}
          </Alert>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card className="shadow mb-4">
        <Card.Header className="py-3 d-flex flex-row align-items-center justify-content-between">
          <h6 className="m-0 font-weight-bold text-primary">
            <FontAwesomeIcon icon={faChartLine} className="me-2" />
            Access Analytics Dashboard
          </h6>
          <div className="d-flex">
            <Form.Group className="me-2 d-flex align-items-center">
              <Form.Label className="me-2 mb-0">From:</Form.Label>
              <DatePicker
                selected={dateRange.startDate}
                onChange={(date) => handleDateRangeChange('startDate', date)}
                selectsStart
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                className="form-control form-control-sm"
                dateFormat="yyyy-MM-dd"
              />
            </Form.Group>
            <Form.Group className="me-2 d-flex align-items-center">
              <Form.Label className="me-2 mb-0">To:</Form.Label>
              <DatePicker
                selected={dateRange.endDate}
                onChange={(date) => handleDateRangeChange('endDate', date)}
                selectsEnd
                startDate={dateRange.startDate}
                endDate={dateRange.endDate}
                minDate={dateRange.startDate}
                className="form-control form-control-sm"
                dateFormat="yyyy-MM-dd"
              />
            </Form.Group>
            <Button variant="outline-primary" size="sm" onClick={handleApplyDateRange}>
              Apply
            </Button>
            <Button 
              variant="outline-secondary" 
              size="sm" 
              className="ms-2"
              onClick={fetchAnalyticsData}
              disabled={loading}
            >
              <FontAwesomeIcon icon={faSync} className={loading ? "me-1 fa-spin" : "me-1"} />
              Refresh
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6} xl={3} className="mb-4">
              <Card className="border-left-primary shadow h-100 py-2">
                <Card.Body>
                  <div className="row no-gutters align-items-center">
                    <div className="col mr-2">
                      <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                        Total Users
                      </div>
                      <div className="h5 mb-0 font-weight-bold text-gray-800">355</div>
                    </div>
                    <div className="col-auto">
                      <FontAwesomeIcon icon={faUsers} className="fa-2x text-gray-300" />
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} xl={3} className="mb-4">
              <Card className="border-left-success shadow h-100 py-2">
                <Card.Body>
                  <div className="row no-gutters align-items-center">
                    <div className="col mr-2">
                      <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                        Unique Roles
                      </div>
                      <div className="h5 mb-0 font-weight-bold text-gray-800">5</div>
                    </div>
                    <div className="col-auto">
                      <FontAwesomeIcon icon={faUserShield} className="fa-2x text-gray-300" />
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} xl={3} className="mb-4">
              <Card className="border-left-info shadow h-100 py-2">
                <Card.Body>
                  <div className="row no-gutters align-items-center">
                    <div className="col mr-2">
                      <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                        Total Permissions
                      </div>
                      <div className="h5 mb-0 font-weight-bold text-gray-800">25</div>
                    </div>
                    <div className="col-auto">
                      <FontAwesomeIcon icon={faLock} className="fa-2x text-gray-300" />
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} xl={3} className="mb-4">
              <Card className="border-left-warning shadow h-100 py-2">
                <Card.Body>
                  <div className="row no-gutters align-items-center">
                    <div className="col mr-2">
                      <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                        Role Changes (30 Days)
                      </div>
                      <div className="h5 mb-0 font-weight-bold text-gray-800">18</div>
                    </div>
                    <div className="col-auto">
                      <FontAwesomeIcon icon={faChartLine} className="fa-2x text-gray-300" />
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Row>
            <Col lg={6} className="mb-4">
              <Card className="shadow h-100">
                <Card.Header className="py-3">
                  <h6 className="m-0 font-weight-bold text-primary">Role Distribution</h6>
                </Card.Header>
                <Card.Body>
                  <div className="chart-pie pt-4 pb-2">
                    <Pie data={roleDistribution} options={pieChartOptions} />
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={6} className="mb-4">
              <Card className="shadow h-100">
                <Card.Header className="py-3">
                  <h6 className="m-0 font-weight-bold text-primary">Permission Usage by Category</h6>
                </Card.Header>
                <Card.Body>
                  <div className="chart-bar">
                    <Bar data={permissionUsage} options={barChartOptions} />
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Row>
            <Col lg={8} className="mb-4">
              <Card className="shadow h-100">
                <Card.Header className="py-3">
                  <h6 className="m-0 font-weight-bold text-primary">Role & Permission Changes Over Time</h6>
                </Card.Header>
                <Card.Body>
                  <div className="chart-area">
                    <Line data={roleChangeTrend} options={lineChartOptions} />
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={4} className="mb-4">
              <Card className="shadow h-100">
                <Card.Header className="py-3">
                  <h6 className="m-0 font-weight-bold text-primary">Top Used Permissions</h6>
                </Card.Header>
                <Card.Body>
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>Permission</th>
                          <th>Users</th>
                          <th>%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topPermissions.map((permission, index) => (
                          <tr key={index}>
                            <td><code>{permission.name}</code></td>
                            <td>{permission.count}</td>
                            <td>{permission.percentage}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Row>
            <Col className="mb-4">
              <Card className="shadow h-100">
                <Card.Header className="py-3">
                  <h6 className="m-0 font-weight-bold text-primary">Roles by Subscription Tier</h6>
                </Card.Header>
                <Card.Body>
                  <div className="chart-bar">
                    <Bar data={subscriptionTierRoles} options={stackedBarOptions} />
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </>
  );
};

export default AccessAnalytics;
