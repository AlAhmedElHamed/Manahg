import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Row, Col, Alert, Spinner, Button, Table, Badge, ProgressBar, Tabs, Tab } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { FaExclamationTriangle, FaCheckCircle, FaUser, FaCalendarAlt, FaClock, FaBook } from 'react-icons/fa';
 


// Register Chart.js components
Chart.register(...registerables);

const PredictiveAnalytics = () => {
  const { courseId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dropoutRiskData, setDropoutRiskData] = useState(null);
  const [completionPredictions, setCompletionPredictions] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentRiskData, setStudentRiskData] = useState(null);
  const [studentLoading, setStudentLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dropout-risk');

  useEffect(() => {
    const fetchDropoutRisk = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/analytics/courses/${courseId}/dropout-risk`);
        setDropoutRiskData(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dropout risk data');
        setLoading(false);
      }
    };

    fetchDropoutRisk();
  }, [courseId]);

  useEffect(() => {
    const fetchCompletionPredictions = async () => {
      if (activeTab === 'completion-prediction') {
        try {
          const response = await axios.get(`/api/analytics/courses/${courseId}/completion-prediction`);
          setCompletionPredictions(response.data);
        } catch (err) {
          setError(err.response?.data?.message || 'Failed to load completion predictions');
        }
      }
    };

    fetchCompletionPredictions();
  }, [courseId, activeTab]);

  const fetchStudentRiskDetails = async (studentId) => {
    try {
      setStudentLoading(true);
      const response = await axios.get(`/api/analytics/courses/${courseId}/students/${studentId}/risk-assessment`);
      setStudentRiskData(response.data);
      setStudentLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load student risk details');
      setStudentLoading(false);
    }
  };

  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    fetchStudentRiskDetails(student._id);
  };

  const getRiskLevelColor = (riskScore) => {
    if (riskScore < 30) return 'success';
    if (riskScore < 60) return 'warning';
    return 'danger';
  };

  const getRiskLevelText = (riskScore) => {
    if (riskScore < 30) return 'Low Risk';
    if (riskScore < 60) return 'Medium Risk';
    return 'High Risk';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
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

  const renderRiskDistribution = () => {
    if (!dropoutRiskData || !dropoutRiskData.riskDistribution) return null;
    
    const { const chartData = mockData.PredictiveAnalytics_chartData;        boconst chartOptions = mockData.PredictiveAnalytics_chartOptions;ent Risk Distribution'
        }
      }
    };
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Risk Distribution</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={7}>
              <div style={{ height: '300px' }}>
                <Pie data={chartData} options={chartOptions} />
              </div>
            </Col>
            <Col md={5}>
              <div className="mt-4">
                <h6>Risk Breakdown</h6>
                <Table bordered>
                  <tbody>
                    <tr>
                      <td><Badge bg="success">Low Risk</Badge></td>
                      <td>{riskDistribution.lowRisk} students</td>
                      <td>{Math.round((riskDistribution.lowRisk / dropoutRiskData.totalStudents) * 100)}%</td>
                    </tr>
                    <tr>
                      <td><Badge bg="warning">Medium Risk</Badge></td>
                      <td>{riskDistribution.mediumRisk} students</td>
                      <td>{Math.round((riskDistribution.mediumRisk / dropoutRiskData.totalStudents) * 100)}%</td>
                    </tr>
                    <tr>
                      <td><Badge bg="danger">High Risk</Badge></td>
                      <td>{riskDistribution.highRisk} students</td>
                      <td>{Math.round((riskDistribution.highRisk / dropoutRiskData.totalStudents) * 100)}%</td>
                    </tr>
                  </tbody>
                </Table>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    );
  };

  const renderRiskFactors = () => {
    if (!dropoutRiskData || !dropoutRiskData.riskFactors) return null;
    
    conconst chartData = mockData.PredictiveAnalytics_chartData;        boconst chartOptions = mockData.PredictiveAnalytics_chartOptions;eight (%)'
          }
        }
      }
    };
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Key Risk Factors</h5>
        </Card.Header>
        <Card.Body>
          <div style={{ height: '300px' }}>
            <Bar data={chartData} options={chartOptions} />
          </div>
        </Card.Body>
      </Card>
    );
  };

  const renderAtRiskStudents = () => {
    if (!dropoutRiskData || !dropoutRiskData.atRiskStudents) return null;
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">At-Risk Students</h5>
        </Card.Header>
        <Card.Body>
          <Table hover responsive>
            <thead>
              <tr>
                <th>Student</th>
                <th>Risk Score</th>
                <th>Last Active</th>
                <th>Completion</th>
                <th>Key Factors</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dropoutRiskData.atRiskStudents.map(student => (
                <tr 
                  key={student._id}
                  className={selectedStudent && selectedStudent._id === student._id ? 'table-active' : ''}
                >
                  <td>{student.firstName} {student.lastName}</td>
                  <td>
                    <div className="d-flex align-items-center">
                      <ProgressBar 
                        variant={getRiskLevelColor(student.riskScore)}
                        now={student.riskScore} 
                        style={{ height: '8px', width: '100px' }}
                        className="me-2"
                      />
                      <span>{student.riskScore}%</span>
                    </div>
                  </td>
                  <td>{formatDate(student.lastActive)}</td>
                  <td>{student.completionPercentage}%</td>
                  <td>
                    {student.keyRiskFactors.map((factor, index) => (
                      <Badge 
                        key={index} 
                        bg="light" 
                        text="dark"
                        className="me-1 mb-1"
                      >
                        {factor}
                      </Badge>
                    ))}
                  </td>
                  <td>
                    <Button 
                      size="sm" 
                      variant="outline-primary"
                      onClick={() => handleStudentSelect(student)}
                    >
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    );
  };

  const renderStudentDetails = () => {
    if (!selectedStudent || !studentRiskData) return null;
    
    const { student, riskAssessment, engagementMetrics, progressMetrics, recommendedActions } = studentRiskData;const engagementTrendData = mockData.PredictiveAnalytics_engagementTrendData;          const engagementOptions = mockData.PredictiveAnalytics_engagementOptions;ent Score'
          }
        }
      }
    };
    
    return (
      <Card className="mt-4">
        <Card.Header>
          <h5 className="mb-0">
            <FaUser className="me-2" />
            {student.firstName} {student.lastName} - Risk Assessment
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={3}>
              <Card className="text-center h-100">
                <Card.Body>
                  <h2 className={`text-${getRiskLevelColor(riskAssessment.dropoutRiskScore)}`}>
                    {riskAssessment.dropoutRiskScore}%
                  </h2>
                  <Card.Text>Dropout Risk Score</Card.Text>
                  <Badge bg={getRiskLevelColor(riskAssessment.dropoutRiskScore)}>
                    {getRiskLevelText(riskAssessment.dropoutRiskScore)}
                  </Badge>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center h-100">
                <Card.Body>
                  <h2>
                    <FaCalendarAlt className="me-2" />
                    {formatDate(engagementMetrics.lastActive)}
                  </h2>
                  <Card.Text>Last Active</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center h-100">
                <Card.Body>
                  <h2>
                    <FaClock className="me-2" />
                    {formatTime(engagementMetrics.totalTimeSpent)}
                  </h2>
                  <Card.Text>Total Time Spent</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center h-100">
                <Card.Body>
                  <h2>
                    <FaBook className="me-2" />
                    {progressMetrics.completionPercentage}%
                  </h2>
                  <Card.Text>Course Completion</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Row className="mb-4">
            <Col md={6}>
              <Card className="h-100">
                <Card.Header>
                  <h6 className="mb-0">Engagement Trend</h6>
                </Card.Header>
                <Card.Body>
                  <Line data={engagementTrendData} options={engagementOptions} />
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="h-100">
                <Card.Header>
                  <h6 className="mb-0">Risk Factors</h6>
                </Card.Header>
                <Card.Body>
                  <Table bordered>
                    <thead>
                      <tr>
                        <th>Factor</th>
                        <th>Value</th>
                        <th>Impact</th>
                      </tr>
                    </thead>
                    <tbody>
                      {riskAssessment.riskFactors.map((factor, index) => (
                        <tr key={index}>
                          <td>{factor.name}</td>
                          <td>{factor.value}</td>
                          <td>
                            <ProgressBar 
                              variant={factor.impact > 70 ? 'danger' : factor.impact > 40 ? 'warning' : 'info'}
                              now={factor.impact} 
                              style={{ height: '8px' }}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Card>
            <Card.Header>
              <h6 className="mb-0">Recommended Actions</h6>
            </Card.Header>
            <Card.Body>
              <ul className="mb-0">
                {recommendedActions.map((action, index) => (
                  <li key={index} className="mb-2">{action}</li>
                ))}
              </ul>
            </Card.Body>
          </Card>
        </Card.Body>
      </Card>
    );
  };

  const renderCompletionPredictions = () => {
    if (!completionPredictions) return null;
    
    const { predictedCompletionRates, timeToCompletionDistribution, moduleCompletionPredictions } = completionPredictions;
    const completionRateData = mockData.PredictiveAnalytics_completionRateData;        borderWidth: 1
        }
      ]
    };
    
    // Prepare time to completion chart data
    const timeLabels = Object.keys(timeToCompletionDistribution);
    const timeData = Object.const timeToCompletionData = mockData.PredictiveAnalytics_timeToCompletionData;        borderWidth: 1
        }
      ]
    };
    
    // Prepare module completion chart data
    const moduleLabels = moduleCompletionPredictions.map(module => module.title);
    const completionRates = moduleCompletionPredictions.map(module => module.predictedCompletionRate);
    const dropoutRates = moduleCompletionPredictions.map(moconst moduleCompletionData = mockData.PredictiveAnalytics_moduleCompletionData;        borderWidth: 1
        }
      ]
    };
    
    return (
      <div>
        <Row className="mb-4">
          <Col md={6}>
            <Card className="h-100">
              <Card.Header>
                <h5 className="mb-0">Predicted Course Completion</h5>
              </Card.Header>
              <Card.Body>
                <div style={{ height: '300px' }}>
                  <Pie 
                    data={completionRateData} 
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'right',
                        },
                        title: {
                          display: true,
                          text: 'Predicted Completion Rates'
                        }
                      }
                    }} 
                  />
                </div>
                <div className="mt-3 text-center">
                  <p>
                    <strong>Overall predicted completion rate: </strong>
                    {Math.round(predictedCompletionRates.overallCompletionRate)}%
                  </p>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="h-100">
              <Card.Header>
                <h5 className="mb-0">Estimated Time to Completion</h5>
              </Card.Header>
              <Card.Body>
                <div style={{ height: '300px' }}>
                  <Bar 
                    data={timeToCompletionData} 
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          display: false,
                        },
                        title: {
                          display: true,
                          text: 'Time to Completion Distribution'
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          title: {
                            display: true,
                            text: 'Number of Students'
                          }
                        },
                        x: {
                          title: {
                            display: true,
                            text: 'Weeks to Complete'
                          }
                        }
                      }
                    }} 
                  />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        
        <Card>
          <Card.Header>
            <h5 className="mb-0">Module-by-Module Completion Predictions</h5>
          </Card.Header>
          <Card.Body>
            <div style={{ height: '400px' }}>
              <Bar 
                data={moduleCompletionData} 
                options={{
                  responsive: true,
                  plugins: {
                    title: {
                      display: true,
                      text: 'Predicted Module Completion & Dropout Rates'
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 100,
                      title: {
                        display: true,
                        text: 'Percentage (%)'
                      }
                    }
                  }
                }} 
              />
            </div>
            
            <Table className="mt-4" hover responsive>
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Predicted Completion</th>
                  <th>Predicted Dropout</th>
                  <th>Risk Level</th>
                  <th>Key Challenges</th>
                </tr>
              </thead>
              <tbody>
                {moduleCompletionPredictions.map(module => (
                  <tr key={module._id}>
                    <td>{module.title}</td>
                    <td>{Math.round(module.predictedCompletionRate)}%</td>
                    <td>{Math.round(module.predictedDropoutRate)}%</td>
                    <td>
                      <Badge 
                        bg={module.predictedDropoutRate > 30 ? 'danger' : module.predictedDropoutRate > 15 ? 'warning' : 'success'}
                      >
                        {module.predictedDropoutRate > 30 ? 'High' : module.predictedDropoutRate > 15 ? 'Medium' : 'Low'}
                      </Badge>
                    </td>
                    <td>
                      {module.keyChallenges.map((challenge, index) => (
                        <Badge 
                          key={index} 
                          bg="light" 
                          text="dark"
                          className="me-1 mb-1"
                        >
                          {challenge}
                        </Badge>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading predictive analytics data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error Loading Data</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }

  return (
    <div className="predictive-analytics">
      <h2 className="mb-4">Predictive Analytics</h2>
      <p className="text-muted mb-4">
        Use machine learning insights to identify at-risk students, predict course completion rates,
        and take proactive measures to improve student success.
      </p>
      
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="dropout-risk" title="Dropout Risk Assessment">
          {renderRiskDistribution()}
          {renderRiskFactors()}
          {renderAtRiskStudents()}
          
          {studentLoading ? (
            <div className="text-center my-4">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2">Loading student details...</p>
            </div>
          ) : (
            renderStudentDetails()
          )}
        </Tab>
        <Tab eventKey="completion-prediction" title="Completion Predictions">
          {renderCompletionPredictions()}
        </Tab>
      </Tabs>
    </div>
  );
};

export default PredictiveAnalytics;
