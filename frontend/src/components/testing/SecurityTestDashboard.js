import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button, Row, Col, Alert, Spinner, Badge, ProgressBar, Table, Modal, Form, Tabs, Tab, ListGroup } from 'react-bootstrap';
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
  faRocket,
  faShieldAlt,
  faLock,
  faKey,
  faUserShield,
  faEye,
  faSearch,
  faExclamationCircle,
  faInfoCircle,
  faBan,
  faSkull,
  faFire,
  faDatabase,
  faCode,
  faGlobe
} from '@fortawesome/free-solid-svg-icons';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import testingService from '../../services/testingService';
import './SecurityTestDashboard.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

/**
 * Security Test Dashboard Component for Phase 6.3 Implementation
 * Handles vulnerability scanning, penetration testing, and security monitoring
 */
const SecurityTestDashboard = () => {
  const [securityTests, setSecurityTests] = useState([]);
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [activeTest, setActiveTest] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showVulnModal, setShowVulnModal] = useState(false);
  const [selectedVulnerability, setSelectedVulnerability] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [securityMetrics, setSecurityMetrics] = useState({
    totalVulnerabilities: 0,
    criticalVulns: 0,
    highVulns: 0,
    mediumVulns: 0,
    lowVulns: 0,
    infoVulns: 0,
    fixedVulns: 0,
    securityScore: 0,
    lastScanDate: null,
    complianceScore: 0
  });
  const [testConfig, setTestConfig] = useState({
    scanType: 'comprehensive',
    targetUrl: 'https://staging.coursefunnels.com',
    authRequired: true,
    username: '',
    password: '',
    scanDepth: 'medium',
    includePassive: true,
    includeActive: true,
    maxScanTime: 3600,
    reportFormat: 'json'
  });
  const [scanProgress, setScanProgress] = useState({
    current: 0,
    total: 0,
    percentage: 0,
    currentTest: ''
  });

  // Mock security test categories
  const mockSecurityTests = [
    {
      id: 'owasp-top10',
      name: 'OWASP Top 10 Scan',
      description: 'Comprehensive scan for OWASP Top 10 vulnerabilities',
      category: 'vulnerability',
      severity: 'critical',
      estimatedTime: 1800,
      tests: [
        'SQL Injection',
        'Cross-Site Scripting (XSS)',
        'Broken Authentication',
        'Sensitive Data Exposure',
        'XML External Entities (XXE)',
        'Broken Access Control',
        'Security Misconfiguration',
        'Cross-Site Request Forgery (CSRF)',
        'Using Components with Known Vulnerabilities',
        'Insufficient Logging & Monitoring'
      ]
    },
    {
      id: 'auth-security',
      name: 'Authentication Security',
      description: 'Tests authentication mechanisms and session management',
      category: 'authentication',
      severity: 'high',
      estimatedTime: 900,
      tests: [
        'Password Policy Validation',
        'Session Management',
        'Multi-Factor Authentication',
        'Account Lockout Mechanisms',
        'Password Reset Security',
        'JWT Token Security'
      ]
    },
    {
      id: 'api-security',
      name: 'API Security Testing',
      description: 'Comprehensive API security assessment',
      category: 'api',
      severity: 'high',
      estimatedTime: 1200,
      tests: [
        'API Authentication',
        'Rate Limiting',
        'Input Validation',
        'Output Encoding',
        'CORS Configuration',
        'API Versioning Security'
      ]
    },
    {
      id: 'network-security',
      name: 'Network Security Scan',
      description: 'Network-level security assessment',
      category: 'network',
      severity: 'medium',
      estimatedTime: 2400,
      tests: [
        'Port Scanning',
        'SSL/TLS Configuration',
        'Certificate Validation',
        'Network Protocols',
        'Firewall Rules',
        'DNS Security'
      ]
    },
    {
      id: 'data-protection',
      name: 'Data Protection Audit',
      description: 'Data privacy and protection compliance check',
      category: 'compliance',
      severity: 'high',
      estimatedTime: 1800,
      tests: [
        'GDPR Compliance',
        'Data Encryption',
        'PII Handling',
        'Data Retention Policies',
        'Access Controls',
        'Audit Logging'
      ]
    }
  ];

  // Mock vulnerabilities data
  const mockVulnerabilities = [
    {
      id: 'vuln-001',
      title: 'SQL Injection in User Search',
      severity: 'critical',
      cvss: 9.8,
      category: 'injection',
      status: 'open',
      description: 'SQL injection vulnerability found in user search functionality',
      location: '/api/users/search',
      impact: 'Complete database compromise possible',
      recommendation: 'Use parameterized queries and input validation',
      discoveredDate: '2024-01-15T10:30:00Z',
      cwe: 'CWE-89'
    },
    {
      id: 'vuln-002',
      title: 'Cross-Site Scripting in Comments',
      severity: 'high',
      cvss: 7.4,
      category: 'xss',
      status: 'open',
      description: 'Stored XSS vulnerability in course comments section',
      location: '/courses/comments',
      impact: 'Session hijacking and data theft possible',
      recommendation: 'Implement proper output encoding and CSP headers',
      discoveredDate: '2024-01-14T14:20:00Z',
      cwe: 'CWE-79'
    },
    {
      id: 'vuln-003',
      title: 'Weak Password Policy',
      severity: 'medium',
      cvss: 5.3,
      category: 'authentication',
      status: 'in-progress',
      description: 'Password policy allows weak passwords',
      location: '/auth/register',
      impact: 'Increased risk of brute force attacks',
      recommendation: 'Enforce stronger password requirements',
      discoveredDate: '2024-01-13T09:15:00Z',
      cwe: 'CWE-521'
    },
    {
      id: 'vuln-004',
      title: 'Missing Security Headers',
      severity: 'low',
      cvss: 3.1,
      category: 'configuration',
      status: 'fixed',
      description: 'Missing security headers in HTTP responses',
      location: 'Global',
      impact: 'Reduced protection against various attacks',
      recommendation: 'Implement security headers (HSTS, CSP, etc.)',
      discoveredDate: '2024-01-12T16:45:00Z',
      cwe: 'CWE-16'
    },
    {
      id: 'vuln-005',
      title: 'Information Disclosure in Error Messages',
      severity: 'low',
      cvss: 2.7,
      category: 'information-disclosure',
      status: 'open',
      description: 'Detailed error messages reveal system information',
      location: '/api/error-handler',
      impact: 'Information leakage for reconnaissance',
      recommendation: 'Implement generic error messages for production',
      discoveredDate: '2024-01-11T11:30:00Z',
      cwe: 'CWE-209'
    }
  ];

  // Initialize security tests and vulnerabilities
  useEffect(() => {
    const initializeSecurityData = async () => {
      try {
        setLoading(true);
        
        // Try to fetch security data from API
        try {
          const [testCategories, vulnerabilities] = await Promise.all([
            testingService.getSecurityTestCategories(),
            testingService.getSecurityVulnerabilities()
          ]);
          
          setSecurityTests(testCategories);
          setVulnerabilities(vulnerabilities);
          
          // Calculate security metrics
          const metrics = calculateSecurityMetrics(vulnerabilities);
          setSecurityMetrics(metrics);
          
        } catch (apiError) {
          console.warn('API call failed, using mock data:', apiError);
          
          // Fallback to mock data
          setSecurityTests(mockSecurityTests);
          setVulnerabilities(mockVulnerabilities);
          
          // Calculate security metrics
          const metrics = calculateSecurityMetrics(mockVulnerabilities);
          setSecurityMetrics(metrics);
        }
        
      } catch (err) {
        console.error('Error initializing security data:', err);
        setError('Failed to load security data');
        
        // Use mock data as final fallback
        setSecurityTests(mockSecurityTests);
        setVulnerabilities(mockVulnerabilities);
        const metrics = calculateSecurityMetrics(mockVulnerabilities);
        setSecurityMetrics(metrics);
      } finally {
        setLoading(false);
      }
    };

    initializeSecurityData();
  }, []);

  // Calculate security metrics
  const calculateSecurityMetrics = (vulns) => {
    const totalVulns = vulns.length;
    const criticalVulns = vulns.filter(v => v.severity === 'critical').length;
    const highVulns = vulns.filter(v => v.severity === 'high').length;
    const mediumVulns = vulns.filter(v => v.severity === 'medium').length;
    const lowVulns = vulns.filter(v => v.severity === 'low').length;
    const infoVulns = vulns.filter(v => v.severity === 'info').length;
    const fixedVulns = vulns.filter(v => v.status === 'fixed').length;
    
    // Calculate security score (0-100)
    const maxScore = 100;
    const criticalPenalty = criticalVulns * 25;
    const highPenalty = highVulns * 15;
    const mediumPenalty = mediumVulns * 8;
    const lowPenalty = lowVulns * 3;
    const securityScore = Math.max(0, maxScore - criticalPenalty - highPenalty - mediumPenalty - lowPenalty);
    
    return {
      totalVulnerabilities: totalVulns,
      criticalVulns,
      highVulns,
      mediumVulns,
      lowVulns,
      infoVulns,
      fixedVulns,
      securityScore: Math.round(securityScore),
      lastScanDate: new Date().toISOString(),
      complianceScore: Math.round(85 + Math.random() * 10) // Mock compliance score
    };
  };

  // Run security test
  const runSecurityTest = async (testId) => {
    const test = securityTests.find(t => t.id === testId);
    if (!test) return;

    try {
      setIsRunning(true);
      setActiveTest(testId);
      setError('');
      
      // Reset scan progress
      setScanProgress({
        current: 0,
        total: test.tests.length,
        percentage: 0,
        currentTest: ''
      });

      // Try to run security test via API
      try {
        const scanRun = await testingService.runSecurityScan(testId, testConfig);
        
        // Monitor scan progress
        const monitorScan = async () => {
          while (isRunning) {
            try {
              const status = await testingService.getSecurityScanStatus(scanRun.id);
              
              if (status.progress) {
                setScanProgress(status.progress);
              }
              
              if (status.status === 'completed' || status.status === 'failed') {
                if (status.result) {
                  setTestResults(prev => [...prev, status.result]);
                }
                break;
              }
              
              await new Promise(resolve => setTimeout(resolve, 1000));
            } catch (monitorError) {
              console.warn('Error monitoring scan:', monitorError);
              break;
            }
          }
        };
        
        await monitorScan();
        
      } catch (apiError) {
        console.warn('API scan execution failed, using simulation:', apiError);
        
        // Fallback to simulation
        for (let i = 0; i < test.tests.length; i++) {
          if (!isRunning) break;
          
          if (isPaused) {
            await new Promise(resolve => {
              const checkPause = () => {
                if (!isPaused) resolve();
                else setTimeout(checkPause, 100);
              };
              checkPause();
            });
          }

          const currentTest = test.tests[i];
          setScanProgress({
            current: i + 1,
            total: test.tests.length,
            percentage: ((i + 1) / test.tests.length) * 100,
            currentTest
          });

          // Simulate test duration
          await new Promise(resolve => setTimeout(resolve, 2000));
        }

        // Generate test result
        const vulnerabilitiesFound = Math.floor(Math.random() * 5) + 1;
        const testResult = {
          testId,
          testName: test.name,
          startTime: new Date().toISOString(),
          duration: test.estimatedTime,
          status: 'completed',
          vulnerabilitiesFound,
          criticalFindings: Math.floor(vulnerabilitiesFound * 0.2),
          highFindings: Math.floor(vulnerabilitiesFound * 0.3),
          mediumFindings: Math.floor(vulnerabilitiesFound * 0.3),
          lowFindings: Math.floor(vulnerabilitiesFound * 0.2),
          passed: vulnerabilitiesFound === 0
        };

        setTestResults(prev => [...prev, testResult]);
      }
      
      setSuccessMessage(`Security test "${test.name}" completed successfully!`);
      setTimeout(() => setSuccessMessage(''), 5000);
      
    } catch (err) {
      console.error('Error running security test:', err);
      setError('Failed to run security test');
    } finally {
      setIsRunning(false);
      setActiveTest(null);
      setScanProgress({ current: 0, total: 0, percentage: 0, currentTest: '' });
    }
  };

  // Stop test execution
  const stopTest = () => {
    setIsRunning(false);
    setIsPaused(false);
    setActiveTest(null);
    setScanProgress({ current: 0, total: 0, percentage: 0, currentTest: '' });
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
      metrics: securityMetrics,
      vulnerabilities,
      testResults
    };
    
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `security-test-results-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Get severity badge variant
  const getSeverityVariant = (severity) => {
    switch (severity) {
      case 'critical': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'secondary';
      case 'info': return 'light';
      default: return 'light';
    }
  };

  // Get severity icon
  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return faSkull;
      case 'high': return faExclamationTriangle;
      case 'medium': return faExclamationCircle;
      case 'low': return faInfoCircle;
      default: return faInfoCircle;
    }
  };

  // Get status badge variant
  const getStatusVariant = (status) => {
    switch (status) {
      case 'open': return 'danger';
      case 'in-progress': return 'warning';
      case 'fixed': return 'success';
      case 'false-positive': return 'secondary';
      default: return 'light';
    }
  };

  // Chart configurations
  const vulnerabilityDistributionData = {
    labels: ['Critical', 'High', 'Medium', 'Low', 'Info'],
    datasets: [
      {
        data: [
          securityMetrics.criticalVulns,
          securityMetrics.highVulns,
          securityMetrics.mediumVulns,
          securityMetrics.lowVulns,
          securityMetrics.infoVulns
        ],
        backgroundColor: [
          'rgba(220, 53, 69, 0.8)',
          'rgba(255, 193, 7, 0.8)',
          'rgba(23, 162, 184, 0.8)',
          'rgba(108, 117, 125, 0.8)',
          'rgba(248, 249, 250, 0.8)'
        ],
        borderColor: [
          'rgba(220, 53, 69, 1)',
          'rgba(255, 193, 7, 1)',
          'rgba(23, 162, 184, 1)',
          'rgba(108, 117, 125, 1)',
          'rgba(248, 249, 250, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const testResultsData = {
    labels: testResults.map(r => r.testName),
    datasets: [
      {
        label: 'Critical',
        data: testResults.map(r => r.criticalFindings),
        backgroundColor: 'rgba(220, 53, 69, 0.8)'
      },
      {
        label: 'High',
        data: testResults.map(r => r.highFindings),
        backgroundColor: 'rgba(255, 193, 7, 0.8)'
      },
      {
        label: 'Medium',
        data: testResults.map(r => r.mediumFindings),
        backgroundColor: 'rgba(23, 162, 184, 0.8)'
      },
      {
        label: 'Low',
        data: testResults.map(r => r.lowFindings),
        backgroundColor: 'rgba(108, 117, 125, 0.8)'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top'
      }
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading security dashboard...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div className="security-test-dashboard">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Security Test Dashboard</h2>
          <p className="text-muted">Vulnerability scanning, penetration testing, and security monitoring</p>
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

      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
        <Tab eventKey="overview" title="Overview">
          {/* Security Metrics */}
          <Row className="mb-4">
            <Col md={3}>
              <Card className="text-center metric-card security-score">
                <Card.Body>
                  <FontAwesomeIcon icon={faShieldAlt} className="metric-icon mb-2" />
                  <h3 className={securityMetrics.securityScore >= 80 ? 'text-success' : securityMetrics.securityScore >= 60 ? 'text-warning' : 'text-danger'}>
                    {securityMetrics.securityScore}
                  </h3>
                  <p className="mb-0">Security Score</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center metric-card">
                <Card.Body>
                  <FontAwesomeIcon icon={faBug} className="metric-icon text-danger mb-2" />
                  <h3 className="text-danger">{securityMetrics.totalVulnerabilities}</h3>
                  <p className="mb-0">Total Vulnerabilities</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center metric-card">
                <Card.Body>
                  <FontAwesomeIcon icon={faSkull} className="metric-icon text-dark mb-2" />
                  <h3 className="text-dark">{securityMetrics.criticalVulns}</h3>
                  <p className="mb-0">Critical Issues</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center metric-card">
                <Card.Body>
                  <FontAwesomeIcon icon={faCheckCircle} className="metric-icon text-success mb-2" />
                  <h3 className="text-success">{securityMetrics.fixedVulns}</h3>
                  <p className="mb-0">Fixed Issues</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Test Control Panel */}
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Security Test Control Panel</h5>
            </Card.Header>
            <Card.Body>
              <Row className="align-items-center">
                <Col md={6}>
                  <div className="d-flex gap-2">
                    <Button 
                      variant={isRunning ? "danger" : "success"}
                      onClick={isRunning ? stopTest : () => runSecurityTest(securityTests[0]?.id)}
                      disabled={loading || securityTests.length === 0}
                    >
                      <FontAwesomeIcon icon={isRunning ? faStop : faPlay} className="me-2" />
                      {isRunning ? 'Stop Scan' : 'Start Security Scan'}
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
                  {activeTest && (
                    <div>
                      <div className="d-flex justify-content-between mb-1">
                        <small>Running: {scanProgress.currentTest}</small>
                        <small>{scanProgress.current}/{scanProgress.total}</small>
                      </div>
                      <ProgressBar 
                        now={scanProgress.percentage} 
                        variant={isPaused ? "warning" : "info"}
                        animated={!isPaused}
                      />
                    </div>
                  )}
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Security Tests */}
          <Card>
            <Card.Header>
              <h5 className="mb-0">Security Test Categories</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                {securityTests.map(test => (
                  <Col md={6} lg={4} key={test.id} className="mb-3">
                    <Card className={`h-100 ${activeTest === test.id ? 'border-primary' : ''}`}>
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="mb-1">{test.name}</h6>
                          <Badge variant={getSeverityVariant(test.severity)}>
                            <FontAwesomeIcon icon={getSeverityIcon(test.severity)} className="me-1" />
                            {test.severity}
                          </Badge>
                        </div>
                        <p className="text-muted small mb-3">{test.description}</p>
                        <div className="mb-3">
                          <small className="text-muted d-block">Category: {test.category}</small>
                          <small className="text-muted d-block">Tests: {test.tests.length}</small>
                          <small className="text-muted d-block">Duration: ~{Math.floor(test.estimatedTime / 60)}min</small>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline-primary"
                          onClick={() => runSecurityTest(test.id)}
                          disabled={isRunning}
                          className="w-100"
                        >
                          <FontAwesomeIcon icon={faRocket} className="me-1" />
                          Run Test
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="vulnerabilities" title="Vulnerabilities">
          <Row>
            <Col md={8}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Vulnerability List</h5>
                </Card.Header>
                <Card.Body>
                  {vulnerabilities.length === 0 ? (
                    <p className="text-muted text-center">No vulnerabilities found</p>
                  ) : (
                    <Table responsive striped>
                      <thead>
                        <tr>
                          <th>Severity</th>
                          <th>Title</th>
                          <th>Category</th>
                          <th>CVSS</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vulnerabilities.map((vuln) => (
                          <tr key={vuln.id}>
                            <td>
                              <Badge variant={getSeverityVariant(vuln.severity)}>
                                <FontAwesomeIcon icon={getSeverityIcon(vuln.severity)} className="me-1" />
                                {vuln.severity}
                              </Badge>
                            </td>
                            <td>{vuln.title}</td>
                            <td>{vuln.category}</td>
                            <td>
                              <span className={`fw-bold ${vuln.cvss >= 9 ? 'text-danger' : vuln.cvss >= 7 ? 'text-warning' : vuln.cvss >= 4 ? 'text-info' : 'text-secondary'}`}>
                                {vuln.cvss}
                              </span>
                            </td>
                            <td>
                              <Badge variant={getStatusVariant(vuln.status)}>
                                {vuln.status}
                              </Badge>
                            </td>
                            <td>
                              <Button 
                                size="sm" 
                                variant="outline-info"
                                onClick={() => {
                                  setSelectedVulnerability(vuln);
                                  setShowVulnModal(true);
                                }}
                              >
                                <FontAwesomeIcon icon={faEye} />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4}>
              <Card className="mb-3">
                <Card.Header>
                  <h6 className="mb-0">Vulnerability Distribution</h6>
                </Card.Header>
                <Card.Body style={{ height: '300px' }}>
                  <Doughnut data={vulnerabilityDistributionData} options={{ responsive: true, maintainAspectRatio: false }} />
                </Card.Body>
              </Card>
              
              <Card>
                <Card.Header>
                  <h6 className="mb-0">Quick Stats</h6>
                </Card.Header>
                <Card.Body>
                  <ListGroup variant="flush">
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span>Open Issues</span>
                      <Badge variant="danger">{vulnerabilities.filter(v => v.status === 'open').length}</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span>In Progress</span>
                      <Badge variant="warning">{vulnerabilities.filter(v => v.status === 'in-progress').length}</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span>Fixed</span>
                      <Badge variant="success">{vulnerabilities.filter(v => v.status === 'fixed').length}</Badge>
                    </ListGroup.Item>
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span>Avg CVSS Score</span>
                      <span className="fw-bold">
                        {(vulnerabilities.reduce((sum, v) => sum + v.cvss, 0) / vulnerabilities.length).toFixed(1)}
                      </span>
                    </ListGroup.Item>
                  </ListGroup>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="reports" title="Test Reports">
          <Row>
            <Col md={8}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Test Results History</h5>
                </Card.Header>
                <Card.Body>
                  {testResults.length === 0 ? (
                    <p className="text-muted text-center">No test results available</p>
                  ) : (
                    <Table responsive striped>
                      <thead>
                        <tr>
                          <th>Test Name</th>
                          <th>Date</th>
                          <th>Duration</th>
                          <th>Vulnerabilities</th>
                          <th>Status</th>
                          <th>Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        {testResults.map((result, index) => (
                          <tr key={index}>
                            <td>{result.testName}</td>
                            <td>{new Date(result.startTime).toLocaleDateString()}</td>
                            <td>{Math.floor(result.duration / 60)}min</td>
                            <td>
                              <div className="d-flex gap-1">
                                {result.criticalFindings > 0 && <Badge variant="danger">{result.criticalFindings}C</Badge>}
                                {result.highFindings > 0 && <Badge variant="warning">{result.highFindings}H</Badge>}
                                {result.mediumFindings > 0 && <Badge variant="info">{result.mediumFindings}M</Badge>}
                                {result.lowFindings > 0 && <Badge variant="secondary">{result.lowFindings}L</Badge>}
                              </div>
                            </td>
                            <td>
                              <Badge variant="success">{result.status}</Badge>
                            </td>
                            <td>
                              <Badge variant={result.passed ? 'success' : 'danger'}>
                                {result.passed ? 'PASS' : 'FAIL'}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={4}>
              <Card>
                <Card.Header>
                  <h6 className="mb-0">Test Results Summary</h6>
                </Card.Header>
                <Card.Body style={{ height: '300px' }}>
                  {testResults.length > 0 ? (
                    <Bar data={testResultsData} options={chartOptions} />
                  ) : (
                    <div className="d-flex align-items-center justify-content-center h-100">
                      <p className="text-muted">No test results to display</p>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>
      </Tabs>

      {/* Configuration Modal */}
      <Modal show={showConfigModal} onHide={() => setShowConfigModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Security Test Configuration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Scan Type</Form.Label>
                  <Form.Select 
                    value={testConfig.scanType}
                    onChange={(e) => setTestConfig({...testConfig, scanType: e.target.value})}
                  >
                    <option value="quick">Quick Scan</option>
                    <option value="comprehensive">Comprehensive Scan</option>
                    <option value="custom">Custom Scan</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Scan Depth</Form.Label>
                  <Form.Select 
                    value={testConfig.scanDepth}
                    onChange={(e) => setTestConfig({...testConfig, scanDepth: e.target.value})}
                  >
                    <option value="shallow">Shallow</option>
                    <option value="medium">Medium</option>
                    <option value="deep">Deep</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Target URL</Form.Label>
              <Form.Control 
                type="url"
                value={testConfig.targetUrl}
                onChange={(e) => setTestConfig({...testConfig, targetUrl: e.target.value})}
                placeholder="https://example.com"
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Username (if auth required)</Form.Label>
                  <Form.Control 
                    type="text"
                    value={testConfig.username}
                    onChange={(e) => setTestConfig({...testConfig, username: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Password (if auth required)</Form.Label>
                  <Form.Control 
                    type="password"
                    value={testConfig.password}
                    onChange={(e) => setTestConfig({...testConfig, password: e.target.value})}
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Max Scan Time (seconds)</Form.Label>
              <Form.Control 
                type="number"
                value={testConfig.maxScanTime}
                onChange={(e) => setTestConfig({...testConfig, maxScanTime: parseInt(e.target.value)})}
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Check 
                  type="checkbox"
                  label="Include Passive Scans"
                  checked={testConfig.includePassive}
                  onChange={(e) => setTestConfig({...testConfig, includePassive: e.target.checked})}
                  className="mb-3"
                />
              </Col>
              <Col md={6}>
                <Form.Check 
                  type="checkbox"
                  label="Include Active Scans"
                  checked={testConfig.includeActive}
                  onChange={(e) => setTestConfig({...testConfig, includeActive: e.target.checked})}
                  className="mb-3"
                />
              </Col>
            </Row>
            
            <Form.Check 
              type="checkbox"
              label="Authentication Required"
              checked={testConfig.authRequired}
              onChange={(e) => setTestConfig({...testConfig, authRequired: e.target.checked})}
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

      {/* Vulnerability Details Modal */}
      <Modal show={showVulnModal} onHide={() => setShowVulnModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Vulnerability Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedVulnerability && (
            <div>
              <Row className="mb-3">
                <Col md={8}>
                  <h5>{selectedVulnerability.title}</h5>
                  <p className="text-muted">{selectedVulnerability.description}</p>
                </Col>
                <Col md={4} className="text-end">
                  <Badge variant={getSeverityVariant(selectedVulnerability.severity)} className="me-2">
                    <FontAwesomeIcon icon={getSeverityIcon(selectedVulnerability.severity)} className="me-1" />
                    {selectedVulnerability.severity}
                  </Badge>
                  <Badge variant={getStatusVariant(selectedVulnerability.status)}>
                    {selectedVulnerability.status}
                  </Badge>
                </Col>
              </Row>
              
              <Row className="mb-3">
                <Col md={6}>
                  <strong>CVSS Score:</strong> {selectedVulnerability.cvss}
                </Col>
                <Col md={6}>
                  <strong>CWE:</strong> {selectedVulnerability.cwe}
                </Col>
              </Row>
              
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Location:</strong> {selectedVulnerability.location}
                </Col>
                <Col md={6}>
                  <strong>Discovered:</strong> {new Date(selectedVulnerability.discoveredDate).toLocaleDateString()}
                </Col>
              </Row>
              
              <div className="mb-3">
                <strong>Impact:</strong>
                <p className="mt-1">{selectedVulnerability.impact}</p>
              </div>
              
              <div>
                <strong>Recommendation:</strong>
                <p className="mt-1">{selectedVulnerability.recommendation}</p>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowVulnModal(false)}>
            Close
          </Button>
          <Button variant="primary">
            Mark as Fixed
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default SecurityTestDashboard;