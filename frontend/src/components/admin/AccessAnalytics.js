import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Row, Col, Spinner, Alert, Form, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faInfoCircle, faSync, faCalendarAlt, faUsers, faUserShield, faLock } from '@fortawesome/free-solid-svg-icons';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import AdminService from '../../services/admin.service';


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
  const { t } = useTranslation('admin');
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

  // Function to translate permission names
  const getPermissionTranslation = (permissionName) => {
    // Handle both formats: 'view:course' and 'view.course'
    const normalizedName = permissionName.replace(/[:.]/g, '.');
    const parts = normalizedName.split('.');
    
    if (parts.length >= 2) {
      // Convert to camelCase format (e.g., 'view.course' to 'viewCourse')
      const action = parts[0];
      const resource = parts[1];
      const camelCaseKey = action + resource.charAt(0).toUpperCase() + resource.slice(1);
      
      const translationKey = `admin.permission.${camelCaseKey}`;
      return t(translationKey) || permissionName;
    }
    
    // Fallback for single-part permissions
    return t(`admin.permission.${permissionName}`) || permissionName;
  };

  // Fetch analytics data
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      // Call the API to get access analytics data
      const params = {
        startDate: dateRange.startDate.toISOString(),
        endDate: dateRange.endDate.toISOString()
      };
      
      const analyticsData = await AdminService.getAccessAnalytics(params);
      
      // Update state with the received data
      setRoleDistribution(analyticsData.roleDistribution);
      setPermissionUsage(analyticsData.permissionUsage);
      setRoleChangeTrend(analyticsData.roleChangeTrend);
      setTopPermissions(analyticsData.topPermissions);
      setSubscriptionTierRoles(analyticsData.subscriptionTierRoles);
      
      setLoading(false);
      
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
    // Apply date range filter and refresh data
    fetchAnalyticsData();
  };
  
  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Access Distribution'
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
        text: 'Access Analytics'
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
        text: 'Access Trends'
      }
    }
  };
  const stackedBarOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Stacked Access Data'
      }
    },
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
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
                  <h6 className="m-0 font-weight-bold text-primary">{t('admin.topUsedPermissions')}</h6>
                </Card.Header>
                <Card.Body>
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>{t('admin.permissionColumn')}</th>
                          <th>{t('admin.usersColumn')}</th>
                          <th>{t('admin.percentageColumn')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topPermissions.map((permission, index) => (
                          <tr key={index}>
                            <td><code>{getPermissionTranslation(permission.name)}</code></td>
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
