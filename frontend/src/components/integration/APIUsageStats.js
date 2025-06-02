import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Alert, Spinner, Table, Badge } from 'react-bootstrap';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import axios from 'axios';
import { FaExclamationTriangle, FaChartLine, FaChartBar, FaChartPie } from 'react-icons/fa';
import './APIManagement.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const APIUsageStats = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchUsageStats();
  }, []);

  const fetchUsageStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/docs/usage-stats');
      setStats(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load API usage statistics: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const getRandomColor = (index) => {
    const colors = [
      'rgba(75, 192, 192, 0.6)',
      'rgba(54, 162, 235, 0.6)',
      'rgba(255, 206, 86, 0.6)',
      'rgba(255, 99, 132, 0.6)',
      'rgba(153, 102, 255, 0.6)',
      'rgba(255, 159, 64, 0.6)',
      'rgba(199, 199, 199, 0.6)',
      'rgba(83, 102, 255, 0.6)',
      'rgba(40, 159, 64, 0.6)',
      'rgba(210, 199, 199, 0.6)'
    ];
    return colors[index % colors.length];
  };

  const getRandomBorderColor = (index) => {
    const colors = [
      'rgba(75, 192, 192, 1)',
      'rgba(54, 162, 235, 1)',
      'rgba(255, 206, 86, 1)',
      'rgba(255, 99, 132, 1)',
      'rgba(153, 102, 255, 1)',
      'rgba(255, 159, 64, 1)',
      'rgba(199, 199, 199, 1)',
      'rgba(83, 102, 255, 1)',
      'rgba(40, 159, 64, 1)',
      'rgba(210, 199, 199, 1)'
    ];
    return colors[index % colors.length];
  };

  const renderRequestsOverTimeChart = () => {
    if (!stats || !stats.requestsOverTime) return null;

    const data = {
      labels: stats.requestsOverTime.map(item => item.date),
      datasets: [
        {
          label: 'API Requests',
          data: stats.requestsOverTime.map(item => item.requests),
          fill: false,
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          borderColor: 'rgba(75, 192, 192, 1)',
          tension: 0.1
        }
      ]
    };

    const options = {
      responsive: true,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: true,
          text: 'API Requests Over Time'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Number of Requests'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Date'
          }
        }
      }
    };

    return (
      <Card className="mb-4">
        <Card.Header className="d-flex align-items-center">
          <FaChartLine className="me-2" /> Requests Over Time
        </Card.Header>
        <Card.Body>
          <Line data={data} options={options} />
        </Card.Body>
      </Card>
    );
  };

  const renderRequestsByEndpointChart = () => {
    if (!stats || !stats.requestsByEndpoint) return null;

    const endpoints = Object.keys(stats.requestsByEndpoint);
    const requestCounts = Object.values(stats.requestsByEndpoint);

    const data = {
      labels: endpoints,
      datasets: [
        {
          label: 'Requests by Endpoint',
          data: requestCounts,
          backgroundColor: endpoints.map((_, index) => getRandomColor(index)),
          borderColor: endpoints.map((_, index) => getRandomBorderColor(index)),
          borderWidth: 1
        }
      ]
    };

    const options = {
      responsive: true,
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: true,
          text: 'Requests by Endpoint'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Number of Requests'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Endpoint'
          }
        }
      }
    };

    return (
      <Card className="mb-4">
        <Card.Header className="d-flex align-items-center">
          <FaChartBar className="me-2" /> Requests by Endpoint
        </Card.Header>
        <Card.Body>
          <Bar data={data} options={options} />
        </Card.Body>
      </Card>
    );
  };

  const renderRequestsByMethodChart = () => {
    if (!stats || !stats.requestsByMethod) return null;

    const methods = Object.keys(stats.requestsByMethod);
    const requestCounts = Object.values(stats.requestsByMethod);

    const data = {
      labels: methods,
      datasets: [
        {
          label: 'Requests by Method',
          data: requestCounts,
          backgroundColor: methods.map((_, index) => getRandomColor(index)),
          borderColor: methods.map((_, index) => getRandomBorderColor(index)),
          borderWidth: 1
        }
      ]
    };

    const options = {
      responsive: true,
      plugins: {
        legend: {
          position: 'right'
        },
        title: {
          display: true,
          text: 'Requests by HTTP Method'
        }
      }
    };

    return (
      <Card className="mb-4">
        <Card.Header className="d-flex align-items-center">
          <FaChartPie className="me-2" /> Requests by HTTP Method
        </Card.Header>
        <Card.Body>
          <Pie data={data} options={options} />
        </Card.Body>
      </Card>
    );
  };

  const renderTopApiKeysTable = () => {
    if (!stats || !stats.topApiKeys) return null;

    return (
      <Card className="mb-4">
        <Card.Header>Top API Keys by Usage</Card.Header>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>#</th>
                <th>API Key Name</th>
                <th>Requests</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {stats.topApiKeys.map((key, index) => {
                const percentage = ((key.requests / stats.totalRequests) * 100).toFixed(2);
                return (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{key.name}</td>
                    <td>{key.requests.toLocaleString()}</td>
                    <td>
                      <Badge bg="primary">{percentage}%</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    );
  };

  const renderSummaryCards = () => {
    if (!stats) return null;

    return (
      <Row className="mb-4">
        <Col md={3}>
          <Card className="summary-card">
            <Card.Body>
              <h2 className="summary-number">{stats.totalRequests.toLocaleString()}</h2>
              <p className="summary-label">Total Requests</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="summary-card">
            <Card.Body>
              <h2 className="summary-number">
                {Object.keys(stats.requestsByEndpoint).length.toLocaleString()}
              </h2>
              <p className="summary-label">Active Endpoints</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="summary-card">
            <Card.Body>
              <h2 className="summary-number">
                {stats.topApiKeys.length.toLocaleString()}
              </h2>
              <p className="summary-label">Active API Keys</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="summary-card">
            <Card.Body>
              <h2 className="summary-number">
                {stats.requestsOverTime.length > 0 
                  ? stats.requestsOverTime[stats.requestsOverTime.length - 1].requests.toLocaleString() 
                  : 0}
              </h2>
              <p className="summary-label">Requests Today</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading API usage statistics...</p>
      </div>
    );
  }

  return (
    <div className="api-usage-stats">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>API Usage Statistics</h2>
      </div>

      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
      )}

      {stats && (
        <>
          {renderSummaryCards()}

          <Row>
            <Col lg={8}>
              {renderRequestsOverTimeChart()}
            </Col>
            <Col lg={4}>
              {renderRequestsByMethodChart()}
            </Col>
          </Row>

          <Row>
            <Col lg={7}>
              {renderRequestsByEndpointChart()}
            </Col>
            <Col lg={5}>
              {renderTopApiKeysTable()}
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default APIUsageStats;
