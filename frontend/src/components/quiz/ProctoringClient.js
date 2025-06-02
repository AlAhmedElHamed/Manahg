import React, { useState, useEffect, useRef } from 'react';
import { 
  Alert, Button, Modal, Spinner, 
  ProgressBar, Card
} from 'react-bootstrap';
import axios from 'axios';
import './ProctoringClient.css';

/**
 * Proctoring Client Component
 * 
 * Handles the student-facing proctoring experience during quizzes
 * including webcam monitoring, screen sharing, and browser lockdown
 */
const ProctoringClient = ({ 
  quizId, 
  attemptId, 
  settings, 
  onProctoringReady,
  onProctoringError
}) => {
  const [sessionId, setSessionId] = useState(null);
  const [status, setStatus] = useState('initializing'); // initializing, ready, error, terminated
  const [error, setError] = useState('');
  const [webcamStream, setWebcamStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [showConsentModal, setShowConsentModal] = useState(true);
  const [consentGiven, setConsentGiven] = useState(false);
  const [setupProgress, setSetupProgress] = useState(0);
  const [setupStep, setSetupStep] = useState('');
  
  const webcamRef = useRef(null);
  const intervalRef = useRef(null);
  
  // Browser info detection
  const getBrowserInfo = () => {
    const userAgent = navigator.userAgent;
    let browser = 'Unknown';
    let browserVersion = 'Unknown';
    let os = 'Unknown';
    let osVersion = 'Unknown';
    
    // Detect browser
    if (userAgent.indexOf('Firefox') > -1) {
      browser = 'Firefox';
    } else if (userAgent.indexOf('SamsungBrowser') > -1) {
      browser = 'Samsung Browser';
    } else if (userAgent.indexOf('Opera') > -1 || userAgent.indexOf('OPR') > -1) {
      browser = 'Opera';
    } else if (userAgent.indexOf('Trident') > -1) {
      browser = 'Internet Explorer';
    } else if (userAgent.indexOf('Edge') > -1) {
      browser = 'Edge';
    } else if (userAgent.indexOf('Chrome') > -1) {
      browser = 'Chrome';
    } else if (userAgent.indexOf('Safari') > -1) {
      browser = 'Safari';
    }
    
    // Detect OS
    if (userAgent.indexOf('Windows') > -1) {
      os = 'Windows';
      if (userAgent.indexOf('Windows NT 10.0') > -1) osVersion = '10';
      else if (userAgent.indexOf('Windows NT 6.3') > -1) osVersion = '8.1';
      else if (userAgent.indexOf('Windows NT 6.2') > -1) osVersion = '8';
      else if (userAgent.indexOf('Windows NT 6.1') > -1) osVersion = '7';
      else if (userAgent.indexOf('Windows NT 6.0') > -1) osVersion = 'Vista';
      else if (userAgent.indexOf('Windows NT 5.1') > -1) osVersion = 'XP';
    } else if (userAgent.indexOf('Mac') > -1) {
      os = 'MacOS';
    } else if (userAgent.indexOf('Android') > -1) {
      os = 'Android';
    } else if (userAgent.indexOf('iOS') > -1 || userAgent.indexOf('iPhone') > -1 || userAgent.indexOf('iPad') > -1) {
      os = 'iOS';
    } else if (userAgent.indexOf('Linux') > -1) {
      os = 'Linux';
    }
    
    // Get device type
    let deviceType = 'desktop';
    if (/Mobi|Android|iPhone|iPad|iPod/i.test(userAgent)) {
      deviceType = 'mobile';
    } else if (/Tablet|iPad/i.test(userAgent)) {
      deviceType = 'tablet';
    }
    
    return {
      userAgent,
      browser,
      browserVersion,
      os,
      osVersion,
      deviceType,
      screenResolution: {
        width: window.screen.width,
        height: window.screen.height
      }
    };
  };
  
  // Start proctoring session
  const startProctoringSession = async () => {
    try {
      setSetupStep('Starting proctoring session...');
      setSetupProgress(40);
      
      const browserInfo = getBrowserInfo();
      
      const response = await axios.post(`/api/quiz-attempts/${attemptId}/proctoring`, {
        browserInfo: {
          userAgent: browserInfo.userAgent,
          browser: browserInfo.browser,
          browserVersion: browserInfo.browserVersion,
          os: browserInfo.os,
          osVersion: browserInfo.osVersion
        },
        screenResolution: browserInfo.screenResolution,
        deviceType: browserInfo.deviceType
      });
      
      setSessionId(response.data.session._id);
      setSetupProgress(100);
      setStatus('ready');
      
      if (onProctoringReady) {
        onProctoringReady(response.data.session._id);
      }
      
      // Start monitoring events
      startEventMonitoring();
    } catch (err) {
      console.error('Error starting proctoring session:', err);
      setError(err.response?.data?.message || 'Failed to start proctoring session');
      setStatus('error');
      
      if (onProctoringError) {
        onProctoringError(err.response?.data?.message || 'Failed to start proctoring session');
      }
    }
  };
  
  // Initialize webcam
  const initializeWebcam = async () => {
    if (!settings.webcamRequired) {
      return true;
    }
    
    try {
      setSetupStep('Accessing webcam...');
      setSetupProgress(10);
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true,
        audio: false
      });
      
      setWebcamStream(stream);
      
      if (webcamRef.current) {
        webcamRef.current.srcObject = stream;
      }
      
      setSetupProgress(20);
      return true;
    } catch (err) {
      console.error('Error accessing webcam:', err);
      setError('Failed to access webcam. Please ensure your camera is connected and you have granted permission to use it.');
      setStatus('error');
      
      if (onProctoringError) {
        onProctoringError('Failed to access webcam');
      }
      
      return false;
    }
  };
  
  // Initialize screen sharing
  const initializeScreenSharing = async () => {
    if (!settings.screenSharingRequired) {
      return true;
    }
    
    try {
      setSetupStep('Requesting screen sharing...');
      setSetupProgress(30);
      
      const stream = await navigator.mediaDevices.getDisplayMedia({ 
        video: true,
        audio: false
      });
      
      setScreenStream(stream);
      
      // Listen for when user stops sharing
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        logProctoringEvent('screen_sharing_stopped', 'high', {
          reason: 'User ended screen sharing'
        });
        
        // Try to restart screen sharing
        initializeScreenSharing();
      });
      
      return true;
    } catch (err) {
      console.error('Error accessing screen sharing:', err);
      setError('Failed to access screen sharing. Please ensure you have granted permission to share your screen.');
      setStatus('error');
      
      if (onProctoringError) {
        onProctoringError('Failed to access screen sharing');
      }
      
      return false;
    }
  };
  
  // Log proctoring event
  const logProctoringEvent = async (eventType, severity = 'info', details = {}) => {
    if (!sessionId) return;
    
    try {
      await axios.post(`/api/proctoring-sessions/${sessionId}/events`, {
        eventType,
        severity,
        details,
        timestamp: new Date()
      });
    } catch (err) {
      console.error('Error logging proctoring event:', err);
    }
  };
  
  // Start event monitoring
  const startEventMonitoring = () => {
    // Monitor tab visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        logProctoringEvent('tab_change', 'high', {
          timestamp: new Date(),
          hidden: true
        });
      }
    });
    
    // Monitor window blur (user switches to another window)
    window.addEventListener('blur', () => {
      logProctoringEvent('window_blur', 'high', {
        timestamp: new Date()
      });
    });
    
    // Monitor fullscreen exit
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) {
        logProctoringEvent('fullscreen_exit', 'warning', {
          timestamp: new Date()
        });
      }
    });
    
    // Monitor browser resize
    window.addEventListener('resize', () => {
      logProctoringEvent('browser_resize', 'info', {
        width: window.innerWidth,
        height: window.innerHeight,
        timestamp: new Date()
      });
    });
    
    // Monitor right-click
    document.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      logProctoringEvent('right_click', 'warning', {
        timestamp: new Date()
      });
      return false;
    });
    
    // Monitor copy/paste
    document.addEventListener('copy', (e) => {
      logProctoringEvent('copy_paste_detected', 'high', {
        action: 'copy',
        timestamp: new Date()
      });
    });
    
    document.addEventListener('paste', (e) => {
      logProctoringEvent('copy_paste_detected', 'high', {
        action: 'paste',
        timestamp: new Date()
      });
    });
    
    // Monitor print attempts
    window.addEventListener('beforeprint', () => {
      logProctoringEvent('print_attempt', 'high', {
        timestamp: new Date()
      });
    });
    
    // Monitor network changes
    window.addEventListener('online', () => {
      logProctoringEvent('network_change', 'info', {
        status: 'online',
        timestamp: new Date()
      });
    });
    
    window.addEventListener('offline', () => {
      logProctoringEvent('network_change', 'warning', {
        status: 'offline',
        timestamp: new Date()
      });
    });
    
    // Prevent browser developer tools
    if (settings.browserLockdownRequired) {
      document.addEventListener('keydown', (e) => {
        // Prevent F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
        if (
          e.key === 'F12' || 
          (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c'))
        ) {
          e.preventDefault();
          logProctoringEvent('browser_console_opened', 'high', {
            key: e.key,
            timestamp: new Date()
          });
          return false;
        }
      });
    }
    
    // Periodic heartbeat
    intervalRef.current = setInterval(() => {
      logProctoringEvent('heartbeat', 'info', {
        timestamp: new Date()
      });
    }, 30000); // Every 30 seconds
  };
  
  // End proctoring session
  const endProctoringSession = async () => {
    if (!sessionId) return;
    
    try {
      await axios.post(`/api/proctoring-sessions/${sessionId}/end`);
      
      // Clean up resources
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
      }
      
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
      }
      
      setStatus('terminated');
    } catch (err) {
      console.error('Error ending proctoring session:', err);
    }
  };
  
  // Initialize proctoring
  const initializeProctoring = async () => {
    setStatus('initializing');
    setSetupProgress(0);
    
    // Initialize webcam if required
    const webcamInitialized = await initializeWebcam();
    if (!webcamInitialized) return;
    
    // Initialize screen sharing if required
    const screenInitialized = await initializeScreenSharing();
    if (!screenInitialized) return;
    
    // Start proctoring session
    await startProctoringSession();
  };
  
  // Handle consent
  const handleConsent = () => {
    setConsentGiven(true);
    setShowConsentModal(false);
    initializeProctoring();
  };
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      if (webcamStream) {
        webcamStream.getTracks().forEach(track => track.stop());
      }
      
      if (screenStream) {
        screenStream.getTracks().forEach(track => track.stop());
      }
      
      if (sessionId) {
        endProctoringSession();
      }
    };
  }, [sessionId, webcamStream, screenStream]);
  
  return (
    <div className="proctoring-client">
      {/* Consent Modal */}
      <Modal
        show={showConsentModal}
        backdrop="static"
        keyboard={false}
        centered
      >
        <Modal.Header>
          <Modal.Title>Proctoring Consent</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          <Alert variant="info">
            <i className="fas fa-info-circle me-2"></i>
            This quiz requires proctoring to ensure academic integrity.
          </Alert>
          
          <p>By proceeding, you consent to the following:</p>
          
          <ul className="proctoring-consent-list">
            {settings.webcamRequired && (
              <li>
                <i className="fas fa-video me-2"></i>
                Access to your webcam for identity verification and monitoring
              </li>
            )}
            
            {settings.screenSharingRequired && (
              <li>
                <i className="fas fa-desktop me-2"></i>
                Sharing your screen during the quiz
              </li>
            )}
            
            {settings.browserLockdownRequired && (
              <li>
                <i className="fas fa-lock me-2"></i>
                Browser lockdown to prevent accessing other tabs or applications
              </li>
            )}
            
            <li>
              <i className="fas fa-shield-alt me-2"></i>
              Monitoring of browser events (tab switching, window focus, etc.)
            </li>
            
            {settings.aiProctoringEnabled && (
              <li>
                <i className="fas fa-robot me-2"></i>
                AI-based monitoring for suspicious activities
              </li>
            )}
          </ul>
          
          <p className="mt-3">
            All monitoring will stop automatically when you complete the quiz or when the time expires.
          </p>
          
          <Alert variant="warning">
            <i className="fas fa-exclamation-triangle me-2"></i>
            Attempting to disable proctoring during the quiz may result in your attempt being flagged or invalidated.
          </Alert>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="secondary" href={`/courses/${quizId.split('/')[0]}`}>
            Cancel Quiz
          </Button>
          <Button variant="primary" onClick={handleConsent}>
            I Consent & Begin Quiz
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Proctoring UI */}
      {!showConsentModal && (
        <div className="proctoring-status-container">
          {status === 'initializing' && (
            <Card className="proctoring-setup-card">
              <Card.Body>
                <div className="text-center mb-3">
                  <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </Spinner>
                  <p className="mt-2 mb-0">{setupStep}</p>
                </div>
                
                <ProgressBar 
                  now={setupProgress} 
                  variant="primary" 
                  className="setup-progress"
                />
              </Card.Body>
            </Card>
          )}
          
          {status === 'error' && (
            <Alert variant="danger" className="proctoring-error">
              <div className="d-flex align-items-center">
                <i className="fas fa-exclamation-circle me-2"></i>
                <div>
                  <div className="fw-bold">Proctoring Error</div>
                  <div>{error}</div>
                </div>
              </div>
              <Button 
                variant="outline-danger" 
                size="sm" 
                className="mt-2"
                onClick={() => initializeProctoring()}
              >
                Retry
              </Button>
            </Alert>
          )}
          
          {status === 'ready' && (
            <div className="proctoring-active">
              <div className="proctoring-indicator">
                <div className="indicator-dot"></div>
                <span>Proctoring Active</span>
              </div>
              
              {settings.webcamRequired && (
                <div className="webcam-container">
                  <video
                    ref={webcamRef}
                    autoPlay
                    playsInline
                    muted
                    className="webcam-preview"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProctoringClient;
