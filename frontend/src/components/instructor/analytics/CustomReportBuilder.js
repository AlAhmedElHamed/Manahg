import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Row, Col, Form, Button, Alert, Spinner, Table } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { FaDownload, FaTable, FaChartBar, FaFilter, FaCalendarAlt, FaSave } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Register Chart.js components
Chart.register(...registerables);

const CustomReportBuilder = () => {
  const { courseId } = useParams();
  const [loading, setLoading] = useState(true);
  const [reportOptions, setReportOptions] = useState(null);
  const [selectedMetrics, setSelectedMetrics] = useState([]);
  const [groupBy, setGroupBy] = useState('none');
  const [filters, setFilters] = useState({});
  const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null
  });
  const [exportFormat, setExportFormat] = useState('json');
  const [reportData, setReportData] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReportOptions = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/analytics/reports/options');
        setReportOptions(response.data);
        
        // Set default metrics
        if (response.data.metrics && response.data.metrics.length > 0) {
          setSelectedMetrics([
            response.data.metrics[0].id,
            response.data.metrics[1].id
          ]);
        }
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load report options');
        setLoading(false);
      }
    };

    fetchReportOptions();
  }, []);

  const handleMetricChange = (metricId) => {
    if (selectedMetrics.includes(metricId)) {
      setSelectedMetrics(selectedMetrics.filter(id => id !== metricId));
    } else {
      setSelectedMetrics([...selectedMetrics, metricId]);
    }
  };

  const handleFilterChange = (filterId, value) => {
    setFilters({
      ...filters,
      [filterId]: value
    });
  };

  const handleRangeFilterChange = (filterId, type, value) => {
    setFilters({
      ...filters,
      [filterId]: {
        ...filters[filterId],
        [type]: value
      }
    });
  };

  const generateReport = async () => {
    try {
      setGenerating(true);
      setError(null);
      
      const response = await axios.post(`/api/analytics/courses/${courseId}/reports/custom`, {
        metrics: selectedMetrics,
        filters,
        groupBy,
        dateRange,
        format: exportFormat
      });
      
      setReportData(response.data);
      setGenerating(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate report');
      setGenerating(false);
    }
  };

  const downloadExcelReport = () => {
    if (reportData && reportData.fileUrl) {
      window.open(reportData.fileUrl, '_blank');
    }
  };

  const renderMetricSelector = () => {
    if (!reportOptions || !reportOptions.metrics) return null;
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0"><FaChartBar className="me-2" /> Select Metrics</h5>
        </Card.Header>
        <Card.Body>
          <p className="text-muted mb-3">Choose the metrics you want to include in your report:</p>
          <Row>
            {reportOptions.metrics.map(metric => (
              <Col md={6} key={metric.id}>
                <Form.Check
                  type="checkbox"
                  id={`metric-${metric.id}`}
                  label={
                    <div>
                      <strong>{metric.name}</strong>
                      <p className="text-muted small mb-0">{metric.description}</p>
                    </div>
                  }
                  checked={selectedMetrics.includes(metric.id)}
                  onChange={() => handleMetricChange(metric.id)}
                  className="mb-3"
                />
              </Col>
            ))}
          </Row>
        </Card.Body>
      </Card>
    );
  };

  const renderGroupBySelector = () => {
    if (!reportOptions || !reportOptions.groupByOptions) return null;
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0"><FaTable className="me-2" /> Group Data By</h5>
        </Card.Header>
        <Card.Body>
          <p className="text-muted mb-3">Choose how to organize your report data:</p>
          <Form.Group>
            <Form.Select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
            >
              {reportOptions.groupByOptions.map(option => (
                <option key={option.id} value={option.id}>
                  {option.name} - {option.description}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Card.Body>
      </Card>
    );
  };

  const renderFilterOptions = () => {
    if (!reportOptions || !reportOptions.filterOptions) return null;
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0"><FaFilter className="me-2" /> Apply Filters</h5>
        </Card.Header>
        <Card.Body>
          <p className="text-muted mb-3">Narrow down your report data with these filters:</p>
          
          {reportOptions.filterOptions.map(filter => (
            <Form.Group key={filter.id} className="mb-3">
              <Form.Label>{filter.name}</Form.Label>
              <p className="text-muted small">{filter.description}</p>
              
              {filter.type === 'range' ? (
                <Row>
                  <Col>
                    <Form.Control
                      type="number"
                      placeholder={`Min (${filter.min})`}
                      min={filter.min}
                      max={filter.max}
                      value={filters[filter.id]?.min || ''}
                      onChange={(e) => handleRangeFilterChange(filter.id, 'min', e.target.value)}
                    />
                  </Col>
                  <Col>
                    <Form.Control
                      type="number"
                      placeholder={`Max (${filter.max})`}
                      min={filter.min}
                      max={filter.max}
                      value={filters[filter.id]?.max || ''}
                      onChange={(e) => handleRangeFilterChange(filter.id, 'max', e.target.value)}
                    />
                  </Col>
                </Row>
              ) : filter.type === 'select' ? (
                <Form.Select
                  value={filters[filter.id] || ''}
                  onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                >
                  <option value="">Select {filter.name}</option>
                  {filter.options.map(option => (
                    <option key={option} value={option}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </option>
                  ))}
                </Form.Select>
              ) : null}
            </Form.Group>
          ))}
          
          <Form.Group className="mb-3">
            <Form.Label><FaCalendarAlt className="me-2" /> Date Range</Form.Label>
            <Row>
              <Col>
                <DatePicker
                  selected={dateRange.startDate}
                  onChange={(date) => setDateRange({ ...dateRange, startDate: date })}
                  selectsStart
                  startDate={dateRange.startDate}
                  endDate={dateRange.endDate}
                  className="form-control"
                  placeholderText="Start Date"
                  dateFormat="yyyy-MM-dd"
                />
              </Col>
              <Col>
                <DatePicker
                  selected={dateRange.endDate}
                  onChange={(date) => setDateRange({ ...dateRange, endDate: date })}
                  selectsEnd
                  startDate={dateRange.startDate}
                  endDate={dateRange.endDate}
                  minDate={dateRange.startDate}
                  className="form-control"
                  placeholderText="End Date"
                  dateFormat="yyyy-MM-dd"
                />
              </Col>
            </Row>
          </Form.Group>
        </Card.Body>
      </Card>
    );
  };

  const renderExportOptions = () => {
    if (!reportOptions || !reportOptions.exportFormats) return null;
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0"><FaDownload className="me-2" /> Export Format</h5>
        </Card.Header>
        <Card.Body>
          <p className="text-muted mb-3">Choose how you want to export your report:</p>
          <Form.Group>
            <div className="d-flex">
              {reportOptions.exportFormats.map(format => (
                <Form.Check
                  key={format.id}
                  type="radio"
                  id={`format-${format.id}`}
                  name="exportFormat"
                  label={format.name}
                  checked={exportFormat === format.id}
                  onChange={() => setExportFormat(format.id)}
                  className="me-4"
                />
              ))}
            </div>
          </Form.Group>
        </Card.Body>
      </Card>
    );
  };

  const renderReportResults = () => {
    if (!reportData) return null;
    
    // If it's an Excel export, show download button
    if (exportFormat === 'excel' && reportData.fileUrl) {
      return (
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Report Generated</h5>
          </Card.Header>
          <Card.Body className="text-center">
            <p>Your Excel report has been generated successfully!</p>
            <Button 
              variant="success" 
              onClick={downloadExcelReport}
              className="mt-2"
            >
              <FaDownload className="me-2" /> Download Excel Report
            </Button>
          </Card.Body>
        </Card>
      );
    }
    
    // For JSON data, render visualizations based on groupBy
    if (reportData.reportType === 'grouped') {
      // Prepare chart data
      const labels = reportData.data.map(item => item._id);
      const counts = reportData.data.map(item => item.count);
      
      // Additional metrics based on groupBy
      let additionalData = [];
      let chartType = 'bar';
      
      if (reportData.groupBy === 'riskLevel') {
        additionalData = [
          {
            label: 'Avg Completion %',
            data: reportData.data.map(item => item.avgCompletionPercentage),
            backgroundColor: 'rgba(54, 162, 235, 0.5)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1
          }
        ];
      } else if (reportData.groupBy === 'completionStage') {
        additionalData = [
          {
            label: 'Avg Risk Score',
            data: reportData.data.map(item => item.avgRiskScore),
            backgroundColor: 'rgba(255, 99, 132, 0.5)',
            borderColor: 'rgba(255, 99, 132, 1)',
            borderWidth: 1
          }
        ];
        chartType = 'pie';
      } else if (reportData.groupBy === 'engagementLevel') {
        additionalData = [
          {
            label: 'Avg Completion %',
            data: reportData.data.map(item => item.avgCompletionPercentage),
            backgroundColor: 'rgba(75, 192, 192, 0.5)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1
          }
        ];
      }
      
      const chartData = {
        labels,
        datasets: [
          {
            label: 'Count',
            data: counts,
            backgroundColor: 'rgba(153, 102, 255, 0.5)',
            borderColor: 'rgba(153, 102, 255, 1)',
            borderWidth: 1
          },
          ...additionalData
        ]
      };
      
      const chartOptions = {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: true,
            text: `Report by ${reportData.groupBy}`
          }
        }
      };
      
      return (
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Report Results</h5>
          </Card.Header>
          <Card.Body>
            <div className="mb-4">
              <h6>Chart Visualization</h6>
              <div style={{ height: '400px' }}>
                {chartType === 'bar' ? (
                  <Bar data={chartData} options={chartOptions} />
                ) : chartType === 'pie' ? (
                  <Pie data={{
                    labels,
                    datasets: [{
                      data: counts,
                      backgroundColor: [
                        'rgba(255, 99, 132, 0.5)',
                        'rgba(54, 162, 235, 0.5)',
                        'rgba(255, 206, 86, 0.5)',
                        'rgba(75, 192, 192, 0.5)',
                        'rgba(153, 102, 255, 0.5)'
                      ]
                    }]
                  }} options={chartOptions} />
                ) : null}
              </div>
            </div>
            
            <div>
              <h6>Data Table</h6>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>{formatGroupByName(reportData.groupBy)}</th>
                    <th>Count</th>
                    {reportData.groupBy === 'riskLevel' && (
                      <>
                        <th>Avg Completion %</th>
                        <th>Avg Time Spent</th>
                        <th>Avg Quiz Score</th>
                      </>
                    )}
                    {reportData.groupBy === 'completionStage' && (
                      <>
                        <th>Avg Risk Score</th>
                        <th>Avg Time Spent</th>
                        <th>Avg Quiz Score</th>
                      </>
                    )}
                    {reportData.groupBy === 'engagementLevel' && (
                      <>
                        <th>Avg Risk Score</th>
                        <th>Avg Completion %</th>
                        <th>Avg Quiz Score</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {reportData.data.map(item => (
                    <tr key={item._id}>
                      <td>{item._id}</td>
                      <td>{item.count}</td>
                      {reportData.groupBy === 'riskLevel' && (
                        <>
                          <td>{formatNumber(item.avgCompletionPercentage)}%</td>
                          <td>{formatNumber(item.avgTimeSpent)} min</td>
                          <td>{formatNumber(item.avgQuizScore)}%</td>
                        </>
                      )}
                      {reportData.groupBy === 'completionStage' && (
                        <>
                          <td>{formatNumber(item.avgRiskScore)}</td>
                          <td>{formatNumber(item.avgTimeSpent)} min</td>
                          <td>{formatNumber(item.avgQuizScore)}%</td>
                        </>
                      )}
                      {reportData.groupBy === 'engagementLevel' && (
                        <>
                          <td>{formatNumber(item.avgRiskScore)}</td>
                          <td>{formatNumber(item.avgCompletionPercentage)}%</td>
                          <td>{formatNumber(item.avgQuizScore)}%</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      );
    } else {
      // Individual student data
      return (
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Individual Student Report</h5>
          </Card.Header>
          <Card.Body>
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  {selectedMetrics.map(metric => (
                    <th key={metric}>{formatMetricName(metric)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reportData.data.map(item => (
                  <tr key={item._id}>
                    <td>{item.student?.firstName} {item.student?.lastName}</td>
                    <td>{item.student?.email}</td>
                    {selectedMetrics.map(metric => (
                      <td key={metric}>
                        {formatMetricValue(metric, item.data[metric])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      );
    }
  };

  // Helper functions
  const formatMetricName = (metric) => {
    const metricNames = {
      'riskScore': 'Risk Score',
      'completionPercentage': 'Completion %',
      'timeSpent': 'Time Spent',
      'lastActive': 'Last Active',
      'activityFrequency': 'Activity Frequency',
      'consistencyScore': 'Consistency Score',
      'currentStreak': 'Current Streak',
      'quizScore': 'Quiz Score',
      'assignmentScore': 'Assignment Score',
      'discussionPosts': 'Discussion Posts',
      'peerInteractions': 'Peer Interactions'
    };
    
    return metricNames[metric] || metric;
  };

  const formatGroupByName = (groupBy) => {
    const groupByNames = {
      'riskLevel': 'Risk Level',
      'completionStage': 'Completion Stage',
      'engagementLevel': 'Engagement Level'
    };
    
    return groupByNames[groupBy] || groupBy;
  };

  const formatMetricValue = (metric, value) => {
    if (value === undefined || value === null) {
      return 'N/A';
    }
    
    if (metric === 'timeSpent') {
      return formatTime(value);
    }
    
    if (metric === 'lastActive') {
      return new Date(value).toLocaleDateString();
    }
    
    if (metric === 'completionPercentage' || metric === 'quizScore' || metric === 'assignmentScore') {
      return `${Math.round(value)}%`;
    }
    
    return value;
  };

  const formatNumber = (value) => {
    if (value === undefined || value === null) {
      return 'N/A';
    }
    
    return Math.round(value * 100) / 100;
  };

  const formatTime = (minutes) => {
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = Math.round(minutes % 60);
      return `${hours}h ${mins}m`;
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading report options...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }

  return (
    <div className="custom-report-builder">
      <h2 className="mb-4">Custom Report Builder</h2>
      <p className="text-muted mb-4">
        Create customized reports to analyze student performance, engagement, and course effectiveness.
        Select metrics, apply filters, and export your data in your preferred format.
      </p>
      
      <Row>
        <Col lg={8}>
          {renderMetricSelector()}
          {renderGroupBySelector()}
          {renderFilterOptions()}
          {renderExportOptions()}
          
          <div className="d-grid gap-2 mb-4">
            <Button 
              variant="primary" 
              size="lg"
              onClick={generateReport}
              disabled={generating || selectedMetrics.length === 0}
            >
              {generating ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                  />
                  Generating Report...
                </>
              ) : (
                <>Generate Report</>
              )}
            </Button>
          </div>
          
          {renderReportResults()}
        </Col>
        
        <Col lg={4}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Report Preview</h5>
            </Card.Header>
            <Card.Body>
              <p><strong>Selected Metrics:</strong></p>
              <ul>
                {selectedMetrics.length > 0 ? (
                  selectedMetrics.map(metric => (
                    <li key={metric}>{formatMetricName(metric)}</li>
                  ))
                ) : (
                  <li className="text-muted">No metrics selected</li>
                )}
              </ul>
              
              <p><strong>Grouping:</strong></p>
              <p>{reportOptions?.groupByOptions?.find(option => option.id === groupBy)?.name || 'None'}</p>
              
              <p><strong>Filters Applied:</strong></p>
              <ul>
                {Object.keys(filters).length > 0 ? (
                  Object.entries(filters).map(([key, value]) => (
                    <li key={key}>
                      {reportOptions?.filterOptions?.find(option => option.id === key)?.name}: {
                        typeof value === 'object' 
                          ? `${value.min || 'min'} - ${value.max || 'max'}`
                          : value
                      }
                    </li>
                  ))
                ) : (
                  <li className="text-muted">No filters applied</li>
                )}
                
                {(dateRange.startDate || dateRange.endDate) && (
                  <li>
                    Date Range: {
                      dateRange.startDate ? dateRange.startDate.toLocaleDateString() : 'All time'
                    } - {
                      dateRange.endDate ? dateRange.endDate.toLocaleDateString() : 'Present'
                    }
                  </li>
                )}
              </ul>
              
              <p><strong>Export Format:</strong></p>
              <p>{reportOptions?.exportFormats?.find(format => format.id === exportFormat)?.name || 'JSON'}</p>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h5 className="mb-0">Tips</h5>
            </Card.Header>
            <Card.Body>
              <ul className="mb-0">
                <li className="mb-2">Select multiple metrics to compare different aspects of student performance.</li>
                <li className="mb-2">Use grouping to identify patterns across different student segments.</li>
                <li className="mb-2">Apply date filters to track changes over specific time periods.</li>
                <li className="mb-2">Export to Excel for offline analysis or sharing with colleagues.</li>
                <li>Save frequently used report configurations for quick access.</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CustomReportBuilder;
