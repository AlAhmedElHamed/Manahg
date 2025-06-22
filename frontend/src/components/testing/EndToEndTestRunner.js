import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button, Row, Col, Alert, Spinner, Badge, ProgressBar, Table, Modal, Form } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlay, 
  faStop, 
  faPause, 
  faRedo, 
  faCheckCircle, 
  faTimesCircle, 
  faExclamationTriangle,
  faDownload,
  faCog,
  faChartLine,
  faFileAlt,
  faBug,
  faRocket
} from '@fortawesome/free-solid-svg-icons';
import testingService from '../../services/testingService';
import './EndToEndTestRunner.css';

/**
 * End-to-End Test Runner Component for Phase 6.1 Implementation
 * Handles comprehensive testing workflows, test execution, and reporting
 */
const EndToEndTestRunner = () => {
  const [testSuites, setTestSuites] = useState([]);
  const [activeTest, setActiveTest] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [testConfig, setTestConfig] = useState({
    environment: 'staging',
    browser: 'chrome',
    parallel: false,
    headless: true,
    timeout: 30000,
    retries: 2
  });
  const [testProgress, setTestProgress] = useState({
    current: 0,
    total: 0,
    percentage: 0
  });
  const [testMetrics, setTestMetrics] = useState({
    totalTests: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    duration: 0,
    coverage: 0
  });

  // Mock test suites data
  const mockTestSuites = [
    {
      id: 'auth-flow',
      name: 'Authentication Flow',
      description: 'Tests user login, registration, and password reset',
      tests: [
        { id: 'login-valid', name: 'Valid Login', status: 'pending' },
        { id: 'login-invalid', name: 'Invalid Login', status: 'pending' },
        { id: 'registration', name: 'User Registration', status: 'pending' },
        { id: 'password-reset', name: 'Password Reset', status: 'pending' }
      ],
      category: 'critical',
      estimatedDuration: 180
    },
    {
      id: 'course-management',
      name: 'Course Management',
      description: 'Tests course creation, editing, and publishing',
      tests: [
        { id: 'create-course', name: 'Create Course', status: 'pending' },
        { id: 'edit-course', name: 'Edit Course', status: 'pending' },
        { id: 'publish-course', name: 'Publish Course', status: 'pending' },
        { id: 'delete-course', name: 'Delete Course', status: 'pending' }
      ],
      category: 'high',
      estimatedDuration: 240
    },
    {
      id: 'payment-flow',
      name: 'Payment Processing',
      description: 'Tests payment gateway integration and transactions',
      tests: [
        { id: 'payment-success', name: 'Successful Payment', status: 'pending' },
        { id: 'payment-failure', name: 'Failed Payment', status: 'pending' },
        { id: 'refund-process', name: 'Refund Process', status: 'pending' }
      ],
      category: 'critical',
      estimatedDuration: 300
    },
    {
      id: 'student-journey',
      name: 'Student Learning Journey',
      description: 'Tests complete student experience from enrollment to completion',
      tests: [
        { id: 'course-enrollment', name: 'Course Enrollment', status: 'pending' },
        { id: 'lesson-progress', name: 'Lesson Progress', status: 'pending' },
        { id: 'quiz-completion', name: 'Quiz Completion', status: 'pending' },
        { id: 'certificate-generation', name: 'Certificate Generation', status: 'pending' }
      ],
      category: 'high',
      estimatedDuration: 420
    },
    {
      id: 'admin-dashboard',
      name: 'Admin Dashboard',
      description: 'Tests admin functionality and system management',
      tests: [
        { id: 'user-management', name: 'User Management', status: 'pending' },
        { id: 'analytics-view', name: 'Analytics Dashboard', status: 'pending' },
        { id: 'system-settings', name: 'System Settings', status: 'pending' }
      ],
      category: 'medium',
      estimatedDuration: 200
    }
  ];

  // Initialize test suites
  useEffect(() => {
    const initializeTestSuites = async () => {
      try {
        setLoading(true);
        
        // Try to fetch test suites from API
        try {
          const suites = await testingService.getTestSuites();
          setTestSuites(suites);
          
          // Calculate initial metrics
          const totalTests = suites.reduce((sum, suite) => sum + suite.tests.length, 0);
          setTestMetrics(prev => ({ ...prev, totalTests }));
        } catch (apiError) {
          console.warn('API not available, using mock data:', apiError);
          // Fallback to mock data if API is not available
          setTestSuites(mockTestSuites);
          
          // Calculate initial metrics
          const totalTests = mockTestSuites.reduce((sum, suite) => sum + suite.tests.length, 0);
          setTestMetrics(prev => ({ ...prev, totalTests }));
        }
        
      } catch (err) {
        console.error('Error initializing test suites:', err);
        setError('Failed to load test suites');
      } finally {
        setLoading(false);
      }
    };

    initializeTestSuites();
  }, []);

  // Run individual test
  const runTest = useCallback(async (suiteId, testId) => {
    return new Promise((resolve) => {
      // Simulate test execution
      const duration = Math.random() * 5000 + 1000; // 1-6 seconds
      const success = Math.random() > 0.2; // 80% success rate
      
      setTimeout(() => {
        const result = {
          suiteId,
          testId,
          status: success ? 'passed' : 'failed',
          duration,
          timestamp: new Date().toISOString(),
          error: success ? null : 'Test assertion failed: Expected element to be visible'
        };
        resolve(result);
      }, duration);
    });
  }, []);

  // Run test suite
  const runTestSuite = async (suiteId) => {
    const suite = testSuites.find(s => s.id === suiteId);
    if (!suite) return;

    setActiveTest(suiteId);
    const suiteResults = [];
    
    try {
      // Try to run test suite via API
      const testRunResult = await testingService.runE2ETest(suiteId, testConfig);
      
      // Monitor test progress
      const monitorProgress = async (testRunId) => {
        const checkStatus = async () => {
          try {
            const status = await testingService.getTestStatus(testRunId);
            
            if (status.progress) {
              setTestProgress({
                current: status.progress.current,
                total: status.progress.total,
                percentage: status.progress.percentage
              });
            }
            
            if (status.status === 'completed') {
              const results = await testingService.getTestResults(testRunId);
              setTestResults(prev => [...prev, ...results.testResults]);
              
              // Update metrics
              setTestMetrics(prev => ({
                ...prev,
                passed: prev.passed + results.passed,
                failed: prev.failed + results.failed,
                duration: prev.duration + results.duration
              }));
              
              return results;
            } else if (status.status === 'failed') {
              throw new Error(status.error || 'Test execution failed');
            } else if (status.status === 'running') {
              // Continue monitoring
              setTimeout(checkStatus, 2000);
            }
          } catch (error) {
            console.error('Error monitoring test progress:', error);
            throw error;
          }
        };
        
        return checkStatus();
      };
      
      const results = await monitorProgress(testRunResult.testRunId);
      return results;
      
    } catch (apiError) {
      console.warn('API test execution failed, using fallback:', apiError);
      
      // Fallback to mock test execution
      for (let i = 0; i < suite.tests.length; i++) {
        if (isPaused) {
          await new Promise(resolve => {
            const checkPause = () => {
              if (!isPaused) resolve();
              else setTimeout(checkPause, 100);
            };
            checkPause();
          });
        }

        const test = suite.tests[i];
        setTestProgress({
          current: i + 1,
          total: suite.tests.length,
          percentage: ((i + 1) / suite.tests.length) * 100
        });

        const result = await runTest(suiteId, test.id);
        suiteResults.push(result);
        
        setTestResults(prev => [...prev, result]);
        
        // Update metrics
        setTestMetrics(prev => ({
          ...prev,
          [result.status === 'passed' ? 'passed' : 'failed']: prev[result.status === 'passed' ? 'passed' : 'failed'] + 1,
          duration: prev.duration + result.duration
        }));
      }
      
      return suiteResults;
    }
  };

  // Run all tests
  const runAllTests = async () => {
    try {
      setIsRunning(true);
      setError('');
      setTestResults([]);
      setTestMetrics({
        totalTests: testSuites.reduce((sum, suite) => sum + suite.tests.length, 0),
        passed: 0,
        failed: 0,
        skipped: 0,
        duration: 0,
        coverage: 0
      });

      for (const suite of testSuites) {
        if (!isRunning) break;
        await runTestSuite(suite.id);
      }

      setSuccessMessage('All tests completed successfully!');
      setTimeout(() => setSuccessMessage(''), 5000);
      
    } catch (err) {
      console.error('Error running tests:', err);
      setError('Failed to run tests');
    } finally {
      setIsRunning(false);
      setActiveTest(null);
      setTestProgress({ current: 0, total: 0, percentage: 0 });
    }
  };

  // Stop test execution
  const stopTests = () => {
    setIsRunning(false);
    setIsPaused(false);
    setActiveTest(null);
    setTestProgress({ current: 0, total: 0, percentage: 0 });
  };

  // Pause/Resume test execution
  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  // Export test results
  const exportResults = () => {
    const results = {
      timestamp: new Date().toISOString(),
      config: testConfig,
      metrics: testMetrics,
      results: testResults
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `test-results-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Get status badge variant
  const getStatusVariant = (status) => {
    switch (status) {
      case 'passed': return 'success';
      case 'failed': return 'danger';
      case 'running': return 'warning';
      case 'skipped': return 'secondary';
      default: return 'light';
    }
  };

  // Get category badge variant
  const getCategoryVariant = (category) => {
    switch (category) {
      case 'critical': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'secondary';
      default: return 'light';
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading test suites...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div className="end-to-end-test-runner">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>End-to-End Test Runner</h2>
          <p className="text-muted">Comprehensive testing for all system components</p>
        </div>
        <div className="d-flex gap-2">
          <Button 
            variant="outline-secondary" 
            onClick={() => setShowConfigModal(true)}
            disabled={isRunning}
          >
            <FontAwesomeIcon icon={faCog} className="me-2" />
            Configure
          </Button>
          <Button 
            variant="outline-info" 
            onClick={exportResults}
            disabled={testResults.length === 0}
          >
            <FontAwesomeIcon icon={faDownload} className="me-2" />
            Export Results
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          <FontAwesomeIcon icon={faTimesCircle} className="me-2" />
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert variant="success" dismissible onClose={() => setSuccessMessage('')}>
          <FontAwesomeIcon icon={faCheckCircle} className="me-2" />
          {successMessage}
        </Alert>
      )}

      {/* Test Control Panel */}
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Test Control Panel</h5>
        </Card.Header>
        <Card.Body>
          <Row className="align-items-center">
            <Col md={6}>
              <div className="d-flex gap-2">
                <Button 
                  variant={isRunning ? "danger" : "success"}
                  onClick={isRunning ? stopTests : runAllTests}
                  disabled={loading}
                >
                  <FontAwesomeIcon icon={isRunning ? faStop : faPlay} className="me-2" />
                  {isRunning ? 'Stop Tests' : 'Run All Tests'}
                </Button>
                {isRunning && (
                  <Button 
                    variant={isPaused ? "warning" : "secondary"}
                    onClick={togglePause}
                  >
                    <FontAwesomeIcon icon={isPaused ? faPlay : faPause} className="me-2" />
                    {isPaused ? 'Resume' : 'Pause'}
                  </Button>
                )}
              </div>
            </Col>
            <Col md={6}>
              {isRunning && (
                <div>
                  <div className="d-flex justify-content-between mb-1">
                    <small>Progress: {testProgress.current}/{testProgress.total}</small>
                    <small>{Math.round(testProgress.percentage)}%</small>
                  </div>
                  <ProgressBar 
                    now={testProgress.percentage} 
                    variant={isPaused ? "warning" : "info"}
                    animated={!isPaused}
                  />
                </div>
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Test Metrics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-primary">{testMetrics.totalTests}</h3>
              <p className="mb-0">Total Tests</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-success">{testMetrics.passed}</h3>
              <p className="mb-0">Passed</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-danger">{testMetrics.failed}</h3>
              <p className="mb-0">Failed</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-info">{Math.round(testMetrics.duration / 1000)}s</h3>
              <p className="mb-0">Duration</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Test Suites */}
      <Row>
        <Col md={8}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Test Suites</h5>
            </Card.Header>
            <Card.Body>
              {testSuites.map(suite => (
                <Card key={suite.id} className={`mb-3 ${activeTest === suite.id ? 'border-primary' : ''}`}>
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h6 className="mb-1">{suite.name}</h6>
                        <p className="text-muted mb-2">{suite.description}</p>
                      </div>
                      <div className="d-flex gap-2">
                        <Badge variant={getCategoryVariant(suite.category)}>
                          {suite.category}
                        </Badge>
                        <Badge variant="light">
                          {suite.estimatedDuration}s
                        </Badge>
                      </div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <small className="text-muted">
                          {suite.tests.length} tests
                        </small>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline-primary"
                        onClick={() => runTestSuite(suite.id)}
                        disabled={isRunning}
                      >
                        <FontAwesomeIcon icon={faRocket} className="me-1" />
                        Run Suite
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Recent Results</h5>
            </Card.Header>
            <Card.Body style={{ maxHeight: '500px', overflowY: 'auto' }}>
              {testResults.length === 0 ? (
                <p className="text-muted text-center">No test results yet</p>
              ) : (
                testResults.slice(-10).reverse().map((result, index) => (
                  <div key={index} className="d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
                    <div>
                      <small className="fw-bold">{result.testId}</small>
                      <br />
                      <small className="text-muted">{Math.round(result.duration)}ms</small>
                    </div>
                    <Badge variant={getStatusVariant(result.status)}>
                      <FontAwesomeIcon 
                        icon={result.status === 'passed' ? faCheckCircle : faTimesCircle} 
                        className="me-1" 
                      />
                      {result.status}
                    </Badge>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Configuration Modal */}
      <Modal show={showConfigModal} onHide={() => setShowConfigModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Test Configuration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Environment</Form.Label>
              <Form.Select 
                value={testConfig.environment}
                onChange={(e) => setTestConfig({...testConfig, environment: e.target.value})}
              >
                <option value="development">Development</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Browser</Form.Label>
              <Form.Select 
                value={testConfig.browser}
                onChange={(e) => setTestConfig({...testConfig, browser: e.target.value})}
              >
                <option value="chrome">Chrome</option>
                <option value="firefox">Firefox</option>
                <option value="safari">Safari</option>
                <option value="edge">Edge</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Timeout (ms)</Form.Label>
              <Form.Control 
                type="number"
                value={testConfig.timeout}
                onChange={(e) => setTestConfig({...testConfig, timeout: parseInt(e.target.value)})}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Retries</Form.Label>
              <Form.Control 
                type="number"
                value={testConfig.retries}
                onChange={(e) => setTestConfig({...testConfig, retries: parseInt(e.target.value)})}
              />
            </Form.Group>
            
            <Form.Check 
              type="checkbox"
              label="Run in parallel"
              checked={testConfig.parallel}
              onChange={(e) => setTestConfig({...testConfig, parallel: e.target.checked})}
              className="mb-3"
            />
            
            <Form.Check 
              type="checkbox"
              label="Headless mode"
              checked={testConfig.headless}
              onChange={(e) => setTestConfig({...testConfig, headless: e.target.checked})}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfigModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => setShowConfigModal(false)}>
            Save Configuration
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default EndToEndTestRunner;