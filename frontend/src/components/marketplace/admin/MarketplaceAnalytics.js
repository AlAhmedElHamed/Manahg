import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, Badge, Button, Dropdown, Modal, Form } from 'react-bootstrap';
import { FaChartLine, FaUsers, FaShoppingCart, FaDollarSign, FaEye, FaDownload, FaFilter, FaCalendarAlt, FaTrendingUp, FaTrendingDown, FaEquals } from 'react-icons/fa';
import './MarketplaceAnalytics.css';

const MarketplaceAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');
  const [showExportModal, setShowExportModal] = useState(false);
  const [analytics, setAnalytics] = useState({
    overview: {
      totalRevenue: 125000,
      totalOrders: 1250,
      totalUsers: 5600,
      totalVendors: 89,
      revenueGrowth: 12.5,
      ordersGrowth: 8.3,
      usersGrowth: 15.2,
      vendorsGrowth: 5.1
    },
    topCategories: [
      { id: 1, name: 'Electronics', revenue: 45000, orders: 320, growth: 15.2 },
      { id: 2, name: 'Fashion', revenue: 32000, orders: 280, growth: 8.7 },
      { id: 3, name: 'Home & Garden', revenue: 28000, orders: 195, growth: -2.1 },
      { id: 4, name: 'Books', revenue: 12000, orders: 145, growth: 22.3 },
      { id: 5, name: 'Sports', revenue: 8000, orders: 110, growth: 5.8 }
    ],
    topVendors: [
      { id: 1, name: 'TechWorld Store', revenue: 18500, orders: 125, rating: 4.8, growth: 18.2 },
      { id: 2, name: 'Fashion Hub', revenue: 15200, orders: 98, rating: 4.6, growth: 12.1 },
      { id: 3, name: 'Home Essentials', revenue: 12800, orders: 87, rating: 4.7, growth: -1.5 },
      { id: 4, name: 'Book Corner', revenue: 9500, orders: 76, rating: 4.9, growth: 25.3 },
      { id: 5, name: 'Sports Central', revenue: 7200, orders: 54, rating: 4.5, growth: 8.7 }
    ],
    recentActivity: [
      { id: 1, type: 'order', description: 'New order #12345 placed', amount: 299.99, time: '2 minutes ago' },
      { id: 2, type: 'vendor', description: 'New vendor registration: TechGear Pro', amount: null, time: '15 minutes ago' },
      { id: 3, type: 'review', description: 'New 5-star review for Electronics category', amount: null, time: '32 minutes ago' },
      { id: 4, type: 'order', description: 'Order #12344 completed', amount: 149.50, time: '1 hour ago' },
      { id: 5, type: 'refund', description: 'Refund processed for order #12340', amount: -89.99, time: '2 hours ago' }
    ],
    salesTrends: {
      daily: [1200, 1350, 1180, 1420, 1650, 1380, 1520],
      weekly: [8500, 9200, 8800, 9600, 10200, 9400, 10800],
      monthly: [35000, 38000, 42000, 45000, 48000, 52000]
    }
  });

  useEffect(() => {
    // Simulate API call
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [dateRange]);

  const handleDateRangeChange = (range) => {
    setDateRange(range);
    setLoading(true);
  };

  const handleExport = (format) => {
    console.log(`Exporting analytics data in ${format} format`);
    setShowExportModal(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatNumber = (number) => {
    return new Intl.NumberFormat('en-US').format(number);
  };

  const getGrowthIcon = (growth) => {
    if (growth > 0) return <FaTrendingUp className="text-success" />;
    if (growth < 0) return <FaTrendingDown className="text-danger" />;
    return <FaEquals className="text-muted" />;
  };

  const getGrowthColor = (growth) => {
    if (growth > 0) return 'text-success';
    if (growth < 0) return 'text-danger';
    return 'text-muted';
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'order': return <FaShoppingCart className="text-primary" />;
      case 'vendor': return <FaUsers className="text-info" />;
      case 'review': return <FaEye className="text-warning" />;
      case 'refund': return <FaDollarSign className="text-danger" />;
      default: return <FaChartLine className="text-secondary" />;
    }
  };

  if (loading) {
    return (
      <div className="analytics-loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading analytics data...</p>
      </div>
    );
  }

  return (
    <div className="marketplace-analytics-container">
      <div className="container-fluid">
        {/* Header */}
        <div className="analytics-header">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="analytics-title">
                <FaChartLine className="me-2" />
                Marketplace Analytics
              </h2>
              <p className="analytics-subtitle">
                Comprehensive insights and performance metrics
              </p>
            </div>
            <div className="d-flex gap-2">
              <Dropdown>
                <Dropdown.Toggle variant="outline-secondary" size="sm">
                  <FaCalendarAlt className="me-1" />
                  {dateRange === '7d' ? 'Last 7 Days' : 
                   dateRange === '30d' ? 'Last 30 Days' : 
                   dateRange === '90d' ? 'Last 90 Days' : 'Last Year'}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => handleDateRangeChange('7d')}>Last 7 Days</Dropdown.Item>
                  <Dropdown.Item onClick={() => handleDateRangeChange('30d')}>Last 30 Days</Dropdown.Item>
                  <Dropdown.Item onClick={() => handleDateRangeChange('90d')}>Last 90 Days</Dropdown.Item>
                  <Dropdown.Item onClick={() => handleDateRangeChange('1y')}>Last Year</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
              <Button 
                variant="primary" 
                size="sm" 
                onClick={() => setShowExportModal(true)}
              >
                <FaDownload className="me-1" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <Card className="analytics-card overview-card">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="card-subtitle mb-2 text-muted">Total Revenue</h6>
                    <h3 className="card-title mb-1">{formatCurrency(analytics.overview.totalRevenue)}</h3>
                    <div className={`growth-indicator ${getGrowthColor(analytics.overview.revenueGrowth)}`}>
                      {getGrowthIcon(analytics.overview.revenueGrowth)}
                      <span className="ms-1">{Math.abs(analytics.overview.revenueGrowth)}%</span>
                    </div>
                  </div>
                  <div className="metric-icon revenue">
                    <FaDollarSign />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="analytics-card overview-card">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="card-subtitle mb-2 text-muted">Total Orders</h6>
                    <h3 className="card-title mb-1">{formatNumber(analytics.overview.totalOrders)}</h3>
                    <div className={`growth-indicator ${getGrowthColor(analytics.overview.ordersGrowth)}`}>
                      {getGrowthIcon(analytics.overview.ordersGrowth)}
                      <span className="ms-1">{Math.abs(analytics.overview.ordersGrowth)}%</span>
                    </div>
                  </div>
                  <div className="metric-icon orders">
                    <FaShoppingCart />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="analytics-card overview-card">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="card-subtitle mb-2 text-muted">Total Users</h6>
                    <h3 className="card-title mb-1">{formatNumber(analytics.overview.totalUsers)}</h3>
                    <div className={`growth-indicator ${getGrowthColor(analytics.overview.usersGrowth)}`}>
                      {getGrowthIcon(analytics.overview.usersGrowth)}
                      <span className="ms-1">{Math.abs(analytics.overview.usersGrowth)}%</span>
                    </div>
                  </div>
                  <div className="metric-icon users">
                    <FaUsers />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <Card className="analytics-card overview-card">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="card-subtitle mb-2 text-muted">Active Vendors</h6>
                    <h3 className="card-title mb-1">{formatNumber(analytics.overview.totalVendors)}</h3>
                    <div className={`growth-indicator ${getGrowthColor(analytics.overview.vendorsGrowth)}`}>
                      {getGrowthIcon(analytics.overview.vendorsGrowth)}
                      <span className="ms-1">{Math.abs(analytics.overview.vendorsGrowth)}%</span>
                    </div>
                  </div>
                  <div className="metric-icon vendors">
                    <FaChartLine />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row>
          {/* Top Categories */}
          <Col lg={6} className="mb-4">
            <Card className="analytics-card">
              <Card.Header>
                <h5 className="mb-0">Top Categories</h5>
              </Card.Header>
              <Card.Body>
                <Table responsive className="analytics-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Revenue</th>
                      <th>Orders</th>
                      <th>Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.topCategories.map((category) => (
                      <tr key={category.id}>
                        <td>
                          <div className="category-name">{category.name}</div>
                        </td>
                        <td>
                          <div className="revenue-amount">{formatCurrency(category.revenue)}</div>
                        </td>
                        <td>
                          <div className="orders-count">{formatNumber(category.orders)}</div>
                        </td>
                        <td>
                          <div className={`growth-indicator ${getGrowthColor(category.growth)}`}>
                            {getGrowthIcon(category.growth)}
                            <span className="ms-1">{Math.abs(category.growth)}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>

          {/* Top Vendors */}
          <Col lg={6} className="mb-4">
            <Card className="analytics-card">
              <Card.Header>
                <h5 className="mb-0">Top Vendors</h5>
              </Card.Header>
              <Card.Body>
                <Table responsive className="analytics-table">
                  <thead>
                    <tr>
                      <th>Vendor</th>
                      <th>Revenue</th>
                      <th>Orders</th>
                      <th>Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.topVendors.map((vendor) => (
                      <tr key={vendor.id}>
                        <td>
                          <div className="vendor-info">
                            <div className="vendor-name">{vendor.name}</div>
                            <div className="vendor-rating">
                              <span className="rating-stars">★</span>
                              <span className="rating-value">{vendor.rating}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="revenue-amount">{formatCurrency(vendor.revenue)}</div>
                        </td>
                        <td>
                          <div className="orders-count">{formatNumber(vendor.orders)}</div>
                        </td>
                        <td>
                          <div className={`growth-indicator ${getGrowthColor(vendor.growth)}`}>
                            {getGrowthIcon(vendor.growth)}
                            <span className="ms-1">{Math.abs(vendor.growth)}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Recent Activity */}
        <Row>
          <Col lg={12}>
            <Card className="analytics-card">
              <Card.Header>
                <h5 className="mb-0">Recent Activity</h5>
              </Card.Header>
              <Card.Body>
                <div className="activity-list">
                  {analytics.recentActivity.map((activity) => (
                    <div key={activity.id} className="activity-item">
                      <div className="activity-icon">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="activity-content">
                        <div className="activity-description">{activity.description}</div>
                        <div className="activity-time">{activity.time}</div>
                      </div>
                      {activity.amount && (
                        <div className={`activity-amount ${activity.amount < 0 ? 'negative' : 'positive'}`}>
                          {formatCurrency(Math.abs(activity.amount))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Export Modal */}
      <Modal show={showExportModal} onHide={() => setShowExportModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Export Analytics Data</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Export Format</Form.Label>
              <Form.Select>
                <option value="pdf">PDF Report</option>
                <option value="excel">Excel Spreadsheet</option>
                <option value="csv">CSV Data</option>
                <option value="json">JSON Data</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Date Range</Form.Label>
              <Form.Select>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="1y">Last Year</option>
                <option value="custom">Custom Range</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Include Sections</Form.Label>
              <div>
                <Form.Check type="checkbox" label="Overview Metrics" defaultChecked />
                <Form.Check type="checkbox" label="Category Performance" defaultChecked />
                <Form.Check type="checkbox" label="Vendor Performance" defaultChecked />
                <Form.Check type="checkbox" label="Recent Activity" />
                <Form.Check type="checkbox" label="Sales Trends" defaultChecked />
              </div>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowExportModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => handleExport('pdf')}>
            <FaDownload className="me-1" />
            Export Data
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MarketplaceAnalytics;