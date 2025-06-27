import React from 'react';
import { Modal, Button, Card, Row, Col, Table } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import './ABTestResultsModal.css';

const ABTestResultsModal = ({ show, onHide, test }) => {
  const { t } = useTranslation('courses');
  
  // Format dates
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Prepare data for conversion rate chart
  const conversionData = [
    {
      name: t('funnels.analytics.abTesting.variantA'),
      value: test?.variantA?.conversionRate || 0,
      color: '#8884d8'
    },
    {
      name: t('funnels.analytics.abTesting.variantB'),
      value: test?.variantB?.conversionRate || 0,
      color: '#82ca9d'
    }
  ];
  
  // Prepare data for visitors chart
  const visitorsData = [
    {
      name: t('funnels.analytics.abTesting.variantA'),
      visitors: test?.variantA?.visitors || 0,
      conversions: test?.variantA?.conversions || 0
    },
    {
      name: t('funnels.analytics.abTesting.variantB'),
      visitors: test?.variantB?.visitors || 0,
      conversions: test?.variantB?.conversions || 0
    }
  ];
  
  // Prepare data for daily trend chart (sample data if not available)
  const trendData = test?.dailyData || [
    { date: '2025-06-20', variantA: 5.2, variantB: 4.8 },
    { date: '2025-06-21', variantA: 5.5, variantB: 5.0 },
    { date: '2025-06-22', variantA: 5.3, variantB: 5.2 },
    { date: '2025-06-23', variantA: 5.7, variantB: 5.3 },
    { date: '2025-06-24', variantA: 5.4, variantB: 5.5 },
    { date: '2025-06-25', variantA: 5.8, variantB: 5.7 },
    { date: '2025-06-26', variantA: 6.0, variantB: 5.9 }
  ];
  
  // Format trend data for display
  const formattedTrendData = trendData.map(item => ({
    ...item,
    date: item.date.substring(5) // Show only month-day
  }));
  
  // Calculate statistical significance
  const calculateSignificance = () => {
    // This is a simplified calculation for demonstration
    // In a real implementation, you would use a proper statistical test
    
    const variantA = test?.variantA;
    const variantB = test?.variantB;
    
    if (!variantA || !variantB) return null;
    
    const conversionRateA = variantA.conversions / variantA.visitors;
    const conversionRateB = variantB.conversions / variantB.visitors;
    
    const standardErrorA = Math.sqrt((conversionRateA * (1 - conversionRateA)) / variantA.visitors);
    const standardErrorB = Math.sqrt((conversionRateB * (1 - conversionRateB)) / variantB.visitors);
    
    const zScore = Math.abs(conversionRateA - conversionRateB) / Math.sqrt(Math.pow(standardErrorA, 2) + Math.pow(standardErrorB, 2));
    
    // Convert z-score to confidence level
    let confidence = 0;
    if (zScore > 2.576) confidence = 99;
    else if (zScore > 1.96) confidence = 95;
    else if (zScore > 1.645) confidence = 90;
    else if (zScore > 1.28) confidence = 80;
    
    return {
      zScore: zScore.toFixed(2),
      confidence,
      significant: confidence >= 95
    };
  };
  
  const significance = calculateSignificance();
  
  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      centered
      className="ab-test-results-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>{test?.name} - {t('funnels.analytics.abTesting.results')}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="test-meta mb-4">
          <Row>
            <Col md={6}>
              <div className="meta-item">
                <span className="meta-label">{t('funnels.analytics.abTesting.created')}:</span>
                <span className="meta-value">{formatDate(test?.createdAt)}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">{t('funnels.analytics.abTesting.status')}:</span>
                <span className="meta-value">{test?.status}</span>
              </div>
            </Col>
            <Col md={6}>
              <div className="meta-item">
                <span className="meta-label">{t('funnels.analytics.abTesting.targetSampleSize')}:</span>
                <span className="meta-value">{test?.targetSampleSize || 1000}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">{t('funnels.analytics.abTesting.totalVisitors')}:</span>
                <span className="meta-value">
                  {(test?.variantA?.visitors || 0) + (test?.variantB?.visitors || 0)}
                </span>
              </div>
            </Col>
          </Row>
          <div className="meta-item mt-2">
            <span className="meta-label">{t('funnels.analytics.abTesting.testDescription')}:</span>
            <span className="meta-value description">{test?.description}</span>
          </div>
        </div>
        
        <Row className="mb-4">
          <Col md={6}>
            <Card className="chart-card">
              <Card.Header>
                <h6>{t('funnels.analytics.abTesting.conversionRates')}</h6>
              </Card.Header>
              <Card.Body>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={conversionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis 
                      tickFormatter={(value) => `${value}%`}
                      domain={[0, 'dataMax + 5']}
                    />
                    <Tooltip formatter={(value) => `${value}%`} />
                    <Bar dataKey="value" name={t('funnels.analytics.metrics.conversionRate')}>
                      {conversionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="chart-card">
              <Card.Header>
                <h6>{t('funnels.analytics.abTesting.visitorsAndConversions')}</h6>
              </Card.Header>
              <Card.Body>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={visitorsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="visitors" 
                      name={t('funnels.analytics.metrics.visitors')} 
                      fill="#8884d8" 
                    />
                    <Bar 
                      dataKey="conversions" 
                      name={t('funnels.analytics.metrics.conversions')} 
                      fill="#82ca9d" 
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        
        <Card className="chart-card mb-4">
          <Card.Header>
            <h6>{t('funnels.analytics.abTesting.conversionTrend')}</h6>
          </Card.Header>
          <Card.Body>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={formattedTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis 
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="variantA" 
                  name={`${t('funnels.analytics.abTesting.variantA')} (${test?.variantA?.name})`} 
                  stroke="#8884d8" 
                  activeDot={{ r: 8 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="variantB" 
                  name={`${t('funnels.analytics.abTesting.variantB')} (${test?.variantB?.name})`} 
                  stroke="#82ca9d" 
                />
              </LineChart>
            </ResponsiveContainer>
          </Card.Body>
        </Card>
        
        <Card className="statistical-significance mb-4">
          <Card.Header>
            <h6>{t('funnels.analytics.abTesting.statisticalSignificance')}</h6>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={8}>
                <p>
                  {significance?.significant 
                    ? t('funnels.analytics.abTesting.significantResult', { confidence: significance.confidence })
                    : t('funnels.analytics.abTesting.notSignificantResult')}
                </p>
                <p className="text-muted">
                  {t('funnels.analytics.abTesting.zScore')}: {significance?.zScore}
                </p>
                {test?.winner && (
                  <div className="winner-info">
                    <h6>{t('funnels.analytics.abTesting.winner')}: {t('funnels.analytics.abTesting.variant')} {test.winner}</h6>
                    <p>
                      {test.winner === 'A' 
                        ? test.variantA.name 
                        : test.variantB.name} {t('funnels.analytics.abTesting.performedBetter')}
                    </p>
                  </div>
                )}
              </Col>
              <Col md={4}>
                <div className="confidence-meter">
                  <div 
                    className="confidence-bar" 
                    style={{ width: `${significance?.confidence || 0}%` }}
                  ></div>
                  <div className="confidence-label">
                    {significance?.confidence || 0}% {t('funnels.analytics.abTesting.confidence')}
                  </div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
        
        <Table striped bordered className="comparison-table">
          <thead>
            <tr>
              <th>{t('funnels.analytics.abTesting.metric')}</th>
              <th>{t('funnels.analytics.abTesting.variantA')} ({test?.variantA?.name})</th>
              <th>{t('funnels.analytics.abTesting.variantB')} ({test?.variantB?.name})</th>
              <th>{t('funnels.analytics.abTesting.difference')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t('funnels.analytics.metrics.visitors')}</td>
              <td>{test?.variantA?.visitors || 0}</td>
              <td>{test?.variantB?.visitors || 0}</td>
              <td>
                {((test?.variantB?.visitors || 0) - (test?.variantA?.visitors || 0))}
              </td>
            </tr>
            <tr>
              <td>{t('funnels.analytics.metrics.conversions')}</td>
              <td>{test?.variantA?.conversions || 0}</td>
              <td>{test?.variantB?.conversions || 0}</td>
              <td>
                {((test?.variantB?.conversions || 0) - (test?.variantA?.conversions || 0))}
              </td>
            </tr>
            <tr>
              <td>{t('funnels.analytics.metrics.conversionRate')}</td>
              <td>{test?.variantA?.conversionRate || 0}%</td>
              <td>{test?.variantB?.conversionRate || 0}%</td>
              <td>
                {((test?.variantB?.conversionRate || 0) - (test?.variantA?.conversionRate || 0)).toFixed(2)}%
              </td>
            </tr>
          </tbody>
        </Table>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          {t('close')}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ABTestResultsModal;
