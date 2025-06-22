import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Tabs, Tab, Table } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faChartLine, 
  faUsers, 
  faMoneyBillWave, 
  faPercentage,
  faCalendarAlt,
  faDownload,
  faChartPie,
  faChartBar,
  faGlobe,
  faFilter,
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import analyticsService from '../../services/analyticsService';
import { useAuth } from '../../contexts/AuthContext';
import './AffiliateAnalyticsDashboard.css';

// Import mock chart components
// In a real app, you would use a charting library like Chart.js, Recharts, etc.
const LineChart = () => (
  <div className="chart-placeholder line-chart">
    <FontAwesomeIcon icon={faChartLine} size="3x" />
    <p>Line Chart Placeholder</p>
  </div>
);

const BarChart = () => (
  <div className="chart-placeholder bar-chart">
    <FontAwesomeIcon icon={faChartBar} size="3x" />
    <p>Bar Chart Placeholder</p>
  </div>
);

const PieChart = () => (
  <div className="chart-placeholder pie-chart">
    <FontAwesomeIcon icon={faChartPie} size="3x" />
    <p>Pie Chart Placeholder</p>
  </div>
);

const GeoChart = () => (
  <div className="chart-placeholder geo-chart">
    <FontAwesomeIcon icon={faGlobe} size="3x" />
    <p>Geographic Distribution Chart</p>
  </div>
);

/**
 * AffiliateAnalyticsDashboard component
 * 
 * Provides affiliates with comprehensive analytics and insights about their performance
 * 
 * @component
 * @returns {JSX.Element} The rendered AffiliateAnalyticsDashboard component
 */
const AffiliateAnalyticsDashboard = () => {
  const { t } = useTranslation('affiliate');
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState('30');
  const [campaignFilter, setCampaignFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    clicks: 0,
    conversions: 0,
    revenue: 0,
    conversionRate: 0
  });
  const [topReferrals, setTopReferrals] = useState([]);
  const [trafficSources, setTrafficSources] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);

  // Fetch affiliate analytics data from backend API
  useEffect(() => {
    const fetchAnalyticsData = async () => {
      if (!user?.id) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Fetch comprehensive affiliate analytics
        const [affiliateData, conversionData, trafficData] = await Promise.all([
          analyticsService.getAffiliateAnalytics({ 
            affiliateId: user.id, 
            timeRange: `${dateRange}d`,
            campaign: campaignFilter !== 'all' ? campaignFilter : undefined
          }),
          analyticsService.getConversionTrackingAnalytics({ 
            affiliateId: user.id, 
            timeRange: `${dateRange}d`
          }),
          analyticsService.getMarketingAnalytics({ 
            affiliateId: user.id, 
            timeRange: `${dateRange}d`
          })
        ]);
        
        // Set stats from affiliate data
        setStats({
          clicks: affiliateData.clicks?.total || 0,
          conversions: affiliateData.conversions?.total || 0,
          revenue: affiliateData.revenue?.total || 0,
          conversionRate: affiliateData.conversionRate || 0
        });
        
        // Set analytics data
        setAnalyticsData({
          ...affiliateData,
          conversionData,
          trafficData
        });
        
        // Set top referrals from conversion data
        if (conversionData.byProduct) {
          setTopReferrals(conversionData.byProduct);
        }
        
        // Set traffic sources from traffic data
        if (trafficData.sources) {
          setTrafficSources(trafficData.sources);
        }
        
      } catch (err) {
        console.error('Error fetching analytics data:', err);
        setError('Failed to load analytics data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchAnalyticsData();
  }, [user?.id, dateRange, campaignFilter]);
  
  if (loading) {
    return (
      <Container className="affiliate-analytics-dashboard">
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
          <p className="mt-2">Loading analytics data...</p>
        </div>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="affiliate-analytics-dashboard">
        <div className="alert alert-danger" role="alert">
          <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
          {error}
        </div>
      </Container>
    );
  }
        course: 'Full Stack Development with MERN',
        clicks: 423,
        conversions: 37,
        revenue: 1109.63,
        conversionRate: 8.7
      },
      {
        id: 4,
        course: 'CSS Animations and Transitions',
        clicks: 321,
        conversions: 19,
        revenue: 379.81,
        conversionRate: 5.9
      },
      {
        id: 5,
        course: 'Python for Data Science',
        clicks: 273,
        conversions: 7,
        revenue: 244.51,
        conversionRate: 2.6
      }
    ]);
    
    // Mock traffic sources data
    setTrafficSources([
      { source: 'Direct', percentage: 35 },
      { source: 'Social Media', percentage: 25 },
      { source: 'Blog', percentage: 20 },
      { source: 'Email', percentage: 15 },
      { source: 'Other', percentage: 5 }
    ]);
  }, []);

  const handleDateRangeChange = (e) => {
    setDateRange(e.target.value);
    // In a real app, this would trigger an API call to get updated data
  };

  const handleCampaignFilterChange = (e) => {
    setCampaignFilter(e.target.value);
    // In a real app, this would trigger an API call to get updated data
  };

  return (
    <Container fluid className="affiliate-analytics-dashboard">
      <Row className="mb-4">
        <Col>
          <h2>{t('affiliate.analyticsDashboard.title', 'Analytics Dashboard')}</h2>
          <p className="text-muted">{t('affiliate.analyticsDashboard.subtitle', 'Track your affiliate performance and earnings')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={4}>
          <Form.Select value={dateRange} onChange={handleDateRangeChange}>
            <option value="7">{t('affiliate.analyticsDashboard.last7Days', 'Last 7 Days')}</option>
            <option value="30">{t('affiliate.analyticsDashboard.last30Days', 'Last 30 Days')}</option>
            <option value="90">{t('affiliate.analyticsDashboard.last90Days', 'Last 90 Days')}</option>
            <option value="365">{t('affiliate.analyticsDashboard.lastYear', 'Last Year')}</option>
            <option value="all">{t('affiliate.analyticsDashboard.allTime', 'All Time')}</option>
          </Form.Select>
        </Col>
        <Col md={4}>
          <Form.Select value={campaignFilter} onChange={handleCampaignFilterChange}>
            <option value="all">{t('affiliate.analyticsDashboard.allCampaigns', 'All Campaigns')}</option>
            <option value="social">{t('affiliate.analyticsDashboard.socialCampaign', 'Social Media Campaign')}</option>
            <option value="email">{t('affiliate.analyticsDashboard.emailCampaign', 'Email Campaign')}</option>
            <option value="blog">{t('affiliate.analyticsDashboard.blogCampaign', 'Blog Campaign')}</option>
          </Form.Select>
        </Col>
        <Col md={4} className="text-end">
          <Button variant="outline-secondary">
            <FontAwesomeIcon icon={faDownload} className="me-2" />
            {t('affiliate.analyticsDashboard.exportReport', 'Export Report')}
          </Button>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-icon">
                <FontAwesomeIcon icon={faUsers} />
              </div>
              <div className="stats-content">
                <h3>{stats.clicks.toLocaleString()}</h3>
                <p>{t('affiliate.analyticsDashboard.totalClicks', 'Total Clicks')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-icon conversions">
                <FontAwesomeIcon icon={faChartLine} />
              </div>
              <div className="stats-content">
                <h3>{stats.conversions.toLocaleString()}</h3>
                <p>{t('affiliate.analyticsDashboard.conversions', 'Conversions')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-icon revenue">
                <FontAwesomeIcon icon={faMoneyBillWave} />
              </div>
              <div className="stats-content">
                <h3>${stats.revenue.toLocaleString()}</h3>
                <p>{t('affiliate.analyticsDashboard.totalRevenue', 'Total Revenue')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-icon rate">
                <FontAwesomeIcon icon={faPercentage} />
              </div>
              <div className="stats-content">
                <h3>{stats.conversionRate}%</h3>
                <p>{t('affiliate.analyticsDashboard.conversionRate', 'Conversion Rate')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow mb-4">
        <Card.Header>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
          >
            <Tab eventKey="overview" title={t('affiliate.analyticsDashboard.overview', 'Overview')} />
            <Tab eventKey="traffic" title={t('affiliate.analyticsDashboard.trafficSources', 'Traffic Sources')} />
            <Tab eventKey="geo" title={t('affiliate.analyticsDashboard.geoDistribution', 'Geographic Distribution')} />
          </Tabs>
        </Card.Header>
        <Card.Body>
          {activeTab === 'overview' && (
            <>
              <Row className="mb-4">
                <Col md={12}>
                  <h5 className="mb-3">{t('affiliate.analyticsDashboard.performanceTrend', 'Performance Trend')}</h5>
                  <LineChart />
                </Col>
              </Row>
              <Row>
                <Col md={12}>
                  <h5 className="mb-3">{t('affiliate.analyticsDashboard.topReferrals', 'Top Referrals')}</h5>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>{t('affiliate.analyticsDashboard.course', 'Course')}</th>
                        <th>{t('affiliate.analyticsDashboard.clicks', 'Clicks')}</th>
                        <th>{t('affiliate.analyticsDashboard.conversions', 'Conversions')}</th>
                        <th>{t('affiliate.analyticsDashboard.revenue', 'Revenue')}</th>
                        <th>{t('affiliate.analyticsDashboard.conversionRate', 'Conversion Rate')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topReferrals.map(referral => (
                        <tr key={referral.id}>
                          <td>{referral.course}</td>
                          <td>{referral.clicks.toLocaleString()}</td>
                          <td>{referral.conversions.toLocaleString()}</td>
                          <td>${referral.revenue.toLocaleString()}</td>
                          <td>{referral.conversionRate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Col>
              </Row>
            </>
          )}
          
          {activeTab === 'traffic' && (
            <Row>
              <Col md={6}>
                <h5 className="mb-3">{t('affiliate.analyticsDashboard.trafficDistribution', 'Traffic Distribution')}</h5>
                <PieChart />
              </Col>
              <Col md={6}>
                <h5 className="mb-3">{t('affiliate.analyticsDashboard.trafficSources', 'Traffic Sources')}</h5>
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>{t('affiliate.analyticsDashboard.source', 'Source')}</th>
                      <th>{t('affiliate.analyticsDashboard.percentage', 'Percentage')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trafficSources.map((source, index) => (
                      <tr key={index}>
                        <td>{source.source}</td>
                        <td>{source.percentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <BarChart />
              </Col>
            </Row>
          )}
          
          {activeTab === 'geo' && (
            <Row>
              <Col md={12}>
                <h5 className="mb-3">{t('affiliate.analyticsDashboard.geoDistribution', 'Geographic Distribution')}</h5>
                <GeoChart />
              </Col>
            </Row>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default AffiliateAnalyticsDashboard;
