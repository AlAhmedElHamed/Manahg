import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { 
  Container, Row, Col, Card, 
  Spinner, Alert, Tabs, Tab, 
  Dropdown, ButtonGroup, Button 
} from 'react-bootstrap';
import { 
  BarChart, Bar, LineChart, Line, 
  PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { FaArrowLeft, FaDownload, FaCalendarAlt } from 'react-icons/fa';
import './FunnelAnalytics.css';

// Custom components
import MetricCard from './MetricCard';
import ConversionChart from './ConversionChart';
import UserFlowDiagram from './UserFlowDiagram';
import DateRangePicker from './DateRangePicker';

const FunnelAnalytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  
  // State
  const [funnel, setFunnel] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    endDate: new Date()
  });
  const [activeTab, setActiveTab] = useState('overview');
  
  // Fetch funnel data and analytics
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch funnel details
        const funnelRes = await axios.get(`/api/funnels/${id}`);
        setFunnel(funnelRes.data);
        
        // Fetch analytics data with date range
        const analyticsRes = await axios.get(`/api/funnels/${id}/analytics`, {
          params: {
            startDate: dateRange.startDate.toISOString(),
            endDate: dateRange.endDate.toISOString()
          }
        });
        setAnalytics(analyticsRes.data);
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load funnel analytics');
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id, dateRange]);
  
  // Handle date range change
  const handleDateRangeChange = (newRange) => {
    setDateRange(newRange);
  };
  
  // Export analytics data
  const handleExport = (format) => {
    // Implementation for exporting data in different formats
    console.log(`Exporting data in ${format} format`);
  };
  
  if (loading) {
    return (
      <div className="analytics-loading">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">{t('loading')}</span>
        </Spinner>
      </div>
    );
  }
  
  if (error) {
    return (
      <Container className="analytics-error">
        <Alert variant="danger">
          {error}
        </Alert>
        <Button variant="secondary" onClick={() => navigate('/funnels')}>
          {t('funnels.backToFunnels')}
        </Button>
      </Container>
    );
  }
  
  return (
    <div className="funnel-analytics">
      <div className="analytics-header">
        <Container>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="d-flex align-items-center">
              <Button 
                variant="link" 
                className="p-0 me-3" 
                onClick={() => navigate(`/funnels/${id}`)}
              >
                <FaArrowLeft />
              </Button>
              <h1>{funnel?.name} - {t('funnels.analytics.title')}</h1>
            </div>
            <div className="d-flex">
              <DateRangePicker 
                dateRange={dateRange}
                onChange={handleDateRangeChange}
              />
              <Dropdown as={ButtonGroup} className="ms-2">
                <Button variant="outline-secondary">
                  <FaDownload className="me-2" />
                  {t('funnels.analytics.export')}
                </Button>
                <Dropdown.Toggle split variant="outline-secondary" />
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => handleExport('csv')}>CSV</Dropdown.Item>
                  <Dropdown.Item onClick={() => handleExport('pdf')}>PDF</Dropdown.Item>
                  <Dropdown.Item onClick={() => handleExport('json')}>JSON</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
        </Container>
      </div>
      
      <Container className="analytics-content">
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k)}
          className="mb-4"
        >
          <Tab eventKey="overview" title={t('funnels.analytics.tabs.overview')}>
            <Row className="mb-4">
              <Col md={3}>
                <MetricCard 
                  title={t('funnels.analytics.metrics.visitors')}
                  value={analytics?.totalVisitors || 0}
                  change={analytics?.visitorChange || 0}
                  icon="users"
                />
              </Col>
              <Col md={3}>
                <MetricCard 
                  title={t('funnels.analytics.metrics.conversions')}
                  value={analytics?.totalConversions || 0}
                  change={analytics?.conversionChange || 0}
                  icon="check-circle"
                />
              </Col>
              <Col md={3}>
                <MetricCard 
                  title={t('funnels.analytics.metrics.conversionRate')}
                  value={`${analytics?.conversionRate || 0}%`}
                  change={analytics?.conversionRateChange || 0}
                  icon="percentage"
                />
              </Col>
              <Col md={3}>
                <MetricCard 
                  title={t('funnels.analytics.metrics.revenue')}
                  value={`$${analytics?.totalRevenue || 0}`}
                  change={analytics?.revenueChange || 0}
                  icon="dollar-sign"
                />
              </Col>
            </Row>
            
            <Row className="mb-4">
              <Col md={8}>
                <Card className="analytics-card">
                  <Card.Header>
                    <h5>{t('funnels.analytics.charts.visitorsTrend')}</h5>
                  </Card.Header>
                  <Card.Body>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analytics?.visitorsTrend || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="visitors" 
                          stroke="#8884d8" 
                          activeDot={{ r: 8 }} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="conversions" 
                          stroke="#82ca9d" 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="analytics-card">
                  <Card.Header>
                    <h5>{t('funnels.analytics.charts.conversionBreakdown')}</h5>
                  </Card.Header>
                  <Card.Body>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analytics?.conversionBreakdown || []}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        >
                          {analytics?.conversionBreakdown?.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
            
            <Row>
              <Col md={12}>
                <Card className="analytics-card">
                  <Card.Header>
                    <h5>{t('funnels.analytics.charts.funnelSteps')}</h5>
                  </Card.Header>
                  <Card.Body>
                    <ConversionChart 
                      data={analytics?.funnelSteps || []}
                    />
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Tab>
          
          <Tab eventKey="userFlow" title={t('funnels.analytics.tabs.userFlow')}>
            <Card className="analytics-card">
              <Card.Header>
                <h5>{t('funnels.analytics.userFlow.title')}</h5>
              </Card.Header>
              <Card.Body>
                <UserFlowDiagram 
                  data={analytics?.userFlowData || {}}
                />
              </Card.Body>
            </Card>
          </Tab>
          
          <Tab eventKey="abTesting" title={t('funnels.analytics.tabs.abTesting')}>
            <div className="ab-testing-container">
              {analytics?.abTests?.length > 0 ? (
                analytics.abTests.map((test, index) => (
                  <Card key={index} className="analytics-card mb-4">
                    <Card.Header>
                      <h5>{test.name}</h5>
                      <span className={`badge bg-${test.status === 'running' ? 'success' : 'secondary'}`}>
                        {test.status}
                      </span>
                    </Card.Header>
                    <Card.Body>
                      <Row>
                        <Col md={6}>
                          <h6>{t('funnels.analytics.abTesting.variant')} A</h6>
                          <p>{test.variantA.description}</p>
                          <div className="variant-metrics">
                            <div className="metric">
                              <span className="metric-label">{t('funnels.analytics.metrics.visitors')}</span>
                              <span className="metric-value">{test.variantA.visitors}</span>
                            </div>
                            <div className="metric">
                              <span className="metric-label">{t('funnels.analytics.metrics.conversions')}</span>
                              <span className="metric-value">{test.variantA.conversions}</span>
                            </div>
                            <div className="metric">
                              <span className="metric-label">{t('funnels.analytics.metrics.conversionRate')}</span>
                              <span className="metric-value">{test.variantA.conversionRate}%</span>
                            </div>
                          </div>
                        </Col>
                        <Col md={6}>
                          <h6>{t('funnels.analytics.abTesting.variant')} B</h6>
                          <p>{test.variantB.description}</p>
                          <div className="variant-metrics">
                            <div className="metric">
                              <span className="metric-label">{t('funnels.analytics.metrics.visitors')}</span>
                              <span className="metric-value">{test.variantB.visitors}</span>
                            </div>
                            <div className="metric">
                              <span className="metric-label">{t('funnels.analytics.metrics.conversions')}</span>
                              <span className="metric-value">{test.variantB.conversions}</span>
                            </div>
                            <div className="metric">
                              <span className="metric-label">{t('funnels.analytics.metrics.conversionRate')}</span>
                              <span className="metric-value">{test.variantB.conversionRate}%</span>
                            </div>
                          </div>
                        </Col>
                      </Row>
                      <hr />
                      <div className="test-results">
                        <h6>{t('funnels.analytics.abTesting.results')}</h6>
                        <p>
                          {test.winner ? (
                            <>
                              <strong>{t('funnels.analytics.abTesting.winner')}: {test.winner}</strong> - 
                              {test.confidenceLevel}% {t('funnels.analytics.abTesting.confidence')}
                            </>
                          ) : (
                            t('funnels.analytics.abTesting.noWinnerYet')
                          )}
                        </p>
                      </div>
                    </Card.Body>
                  </Card>
                ))
              ) : (
                <div className="empty-state">
                  <h4>{t('funnels.analytics.abTesting.noTests')}</h4>
                  <p>{t('funnels.analytics.abTesting.createTestPrompt')}</p>
                  <Button variant="primary">
                    {t('funnels.analytics.abTesting.createTest')}
                  </Button>
                </div>
              )}
            </div>
          </Tab>
        </Tabs>
      </Container>
    </div>
  );
};

export default FunnelAnalytics;
