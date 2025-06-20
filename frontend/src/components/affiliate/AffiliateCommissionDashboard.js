import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Tabs, Tab, Badge, ProgressBar } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faMoneyBillWave, 
  faChartLine, 
  faCalendarAlt, 
  faDownload, 
  faFilter,
  faSearch,
  faExternalLinkAlt,
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import { getAffiliateStats, getAffiliatePayments, getAffiliateReferrals } from '../../services/affiliateService';
import { useAuth } from '../../contexts/AuthContext';
import './AffiliateCommissionDashboard.css';

// Import mock chart component
// In a real app, you would use a charting library like Chart.js, Recharts, etc.
const LineChart = () => (
  <div className="chart-placeholder line-chart">
    <FontAwesomeIcon icon={faChartLine} size="3x" />
    <p>Commission Trend Chart</p>
  </div>
);

/**
 * AffiliateCommissionDashboard component
 * 
 * Dashboard for affiliates to track their commissions, earnings, and payment status
 * 
 * @component
 * @returns {JSX.Element} The rendered AffiliateCommissionDashboard component
 */
const AffiliateCommissionDashboard = () => {
  const { t } = useTranslation('affiliate');
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState('30');
  const [commissions, setCommissions] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    pendingCommissions: 0,
    approvedCommissions: 0,
    conversionRate: 0
  });

  // Fetch affiliate commission data from backend API
  useEffect(() => {
    const fetchCommissionData = async () => {
      if (!user?.id) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Fetch affiliate stats
        const statsData = await getAffiliateStats(user.id, { dateRange });
        setStats({
          totalEarnings: statsData.earnings?.total || 0,
          pendingCommissions: statsData.earnings?.pending || 0,
          approvedCommissions: statsData.earnings?.paid || 0,
          conversionRate: statsData.referrals?.conversionRate || 0
        });
        
        // Fetch commission/referral data
        const referralsData = await getAffiliateReferrals(user.id, { dateRange });
        setCommissions(referralsData || []);
        
      } catch (err) {
        console.error('Error fetching commission data:', err);
        setError('Failed to load commission data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCommissionData();
  }, [user?.id, dateRange]);
  
  // Handle date range change
  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
  };
  
  if (loading) {
    return (
      <Container className="affiliate-commission-dashboard">
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
          <p className="mt-2">Loading commission data...</p>
        </div>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="affiliate-commission-dashboard">
        <div className="alert alert-danger" role="alert">
          <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
          {error}
        </div>
      </Container>
    );
  },
      {
        id: 6,
        course: 'Advanced JavaScript Patterns',
        customer: 'Emily Davis',
        amount: 49.99,
        commission: 14.99,
        date: '2025-05-20',
        status: 'paid',
        paidDate: '2025-06-18',
        referralLink: 'https://coursefunnels.com/js-advanced?ref=af123'
      }
    ];
    
    setCommissions(mockCommissions);
    
    // Calculate stats
    const totalEarnings = mockCommissions.reduce((sum, commission) => sum + commission.commission, 0);
    const pendingCommissions = mockCommissions
      .filter(commission => commission.status === 'pending')
      .reduce((sum, commission) => sum + commission.commission, 0);
    const approvedCommissions = mockCommissions
      .filter(commission => commission.status === 'approved')
      .reduce((sum, commission) => sum + commission.commission, 0);
    
    setStats({
      totalEarnings: totalEarnings.toFixed(2),
      pendingCommissions: pendingCommissions.toFixed(2),
      approvedCommissions: approvedCommissions.toFixed(2),
      conversionRate: 12.5 // Mock conversion rate
    });
  }, []);

  const handleDateRangeChange = (e) => {
    setDateRange(e.target.value);
    // In a real app, this would trigger an API call to get updated data
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredCommissions = commissions.filter(commission => {
    const matchesSearch = 
      commission.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
      commission.customer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = 
      (activeTab === 'all') ||
      (activeTab === commission.status);
    
    return matchesSearch && matchesTab;
  });

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending':
        return <Badge bg="warning">Pending</Badge>;
      case 'approved':
        return <Badge bg="success">Approved</Badge>;
      case 'paid':
        return <Badge bg="info">Paid</Badge>;
      case 'rejected':
        return <Badge bg="danger">Rejected</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  return (
    <Container fluid className="affiliate-commission-dashboard">
      <Row className="mb-4">
        <Col>
          <h2>{t('affiliate.commissionDashboard.title', 'Commission Dashboard')}</h2>
          <p className="text-muted">{t('affiliate.commissionDashboard.subtitle', 'Track your commissions, earnings, and payment status')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group>
            <div className="search-input-wrapper">
              <Form.Control
                type="text"
                placeholder={t('affiliate.commissionDashboard.searchPlaceholder', 'Search by course or customer...')}
                value={searchTerm}
                onChange={handleSearch}
              />
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
            </div>
          </Form.Group>
        </Col>
        <Col md={3}>
          <Form.Select value={dateRange} onChange={handleDateRangeChange}>
            <option value="7">{t('affiliate.commissionDashboard.last7Days', 'Last 7 Days')}</option>
            <option value="30">{t('affiliate.commissionDashboard.last30Days', 'Last 30 Days')}</option>
            <option value="90">{t('affiliate.commissionDashboard.last90Days', 'Last 90 Days')}</option>
            <option value="365">{t('affiliate.commissionDashboard.lastYear', 'Last Year')}</option>
            <option value="all">{t('affiliate.commissionDashboard.allTime', 'All Time')}</option>
          </Form.Select>
        </Col>
        <Col md={3} className="text-end">
          <Button variant="outline-secondary">
            <FontAwesomeIcon icon={faDownload} className="me-2" />
            {t('affiliate.commissionDashboard.exportReport', 'Export Report')}
          </Button>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-icon">
                <FontAwesomeIcon icon={faMoneyBillWave} />
              </div>
              <div className="stats-content">
                <h3>${stats.totalEarnings}</h3>
                <p>{t('affiliate.commissionDashboard.totalEarnings', 'Total Earnings')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-icon pending">
                <FontAwesomeIcon icon={faMoneyBillWave} />
              </div>
              <div className="stats-content">
                <h3>${stats.pendingCommissions}</h3>
                <p>{t('affiliate.commissionDashboard.pendingCommissions', 'Pending Commissions')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-icon approved">
                <FontAwesomeIcon icon={faMoneyBillWave} />
              </div>
              <div className="stats-content">
                <h3>${stats.approvedCommissions}</h3>
                <p>{t('affiliate.commissionDashboard.approvedCommissions', 'Approved Commissions')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-icon conversion">
                <FontAwesomeIcon icon={faChartLine} />
              </div>
              <div className="stats-content">
                <h3>{stats.conversionRate}%</h3>
                <p>{t('affiliate.commissionDashboard.conversionRate', 'Conversion Rate')}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Chart */}
      <Row className="mb-4">
        <Col md={12}>
          <Card className="chart-card">
            <Card.Header>
              <h5>{t('affiliate.commissionDashboard.earningsTrend', 'Earnings Trend')}</h5>
            </Card.Header>
            <Card.Body>
              <LineChart />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Commissions Table */}
      <Card className="shadow">
        <Card.Header>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-3"
          >
            <Tab eventKey="all" title={t('affiliate.commissionDashboard.allCommissions', 'All Commissions')} />
            <Tab eventKey="pending" title={t('affiliate.commissionDashboard.pendingCommissions', 'Pending')} />
            <Tab eventKey="approved" title={t('affiliate.commissionDashboard.approvedCommissions', 'Approved')} />
            <Tab eventKey="paid" title={t('affiliate.commissionDashboard.paidCommissions', 'Paid')} />
          </Tabs>
        </Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>{t('affiliate.commissionDashboard.course', 'Course')}</th>
                <th>{t('affiliate.commissionDashboard.customer', 'Customer')}</th>
                <th>{t('affiliate.commissionDashboard.amount', 'Amount')}</th>
                <th>{t('affiliate.commissionDashboard.commission', 'Commission')}</th>
                <th>{t('affiliate.commissionDashboard.date', 'Date')}</th>
                <th>{t('affiliate.commissionDashboard.status', 'Status')}</th>
                <th>{t('affiliate.commissionDashboard.referralLink', 'Referral Link')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredCommissions.length > 0 ? (
                filteredCommissions.map(commission => (
                  <tr key={commission.id}>
                    <td>{commission.course}</td>
                    <td>{commission.customer}</td>
                    <td>${commission.amount.toFixed(2)}</td>
                    <td className="commission-amount">${commission.commission.toFixed(2)}</td>
                    <td>{commission.date}</td>
                    <td>{getStatusBadge(commission.status)}</td>
                    <td>
                      <Button variant="link" size="sm" className="p-0" title="Open referral link">
                        <FontAwesomeIcon icon={faExternalLinkAlt} />
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    {t('affiliate.commissionDashboard.noCommissions', 'No commissions found matching your criteria')}
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default AffiliateCommissionDashboard;
