import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './ABTestDetails.css';
import ABTestResults from './ABTestResults';

const ABTestDetails = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  
const fetchTest = useCallback(async () => { {
    try {
      setLoading(true);
      const response = await axios.get(`/api/ab-testing/tests/${testId}`);
      setTest(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching test:', err);
      
      if (err.response && err.response.status === 404) {
        setError('A/B test not found.');
      } else {
        setError('Failed to load test details. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, []);\n\n  useEffect(() => {
    fetchTest();
  }, [testId, fetchTest]);
  
  
  
  const handleDeleteTest = async () => {
    if (!window.confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`/api/ab-testing/tests/${testId}`);
      navigate('/ab-testing', { 
        state: { success: true, message: 'Test deleted successfully!' } 
      });
    } catch (err) {
      console.error('Error deleting test:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to delete test. Please try again.');
      }
    }
  };
  
  const handleStartTest = async () => {
    try {
      const response = await axios.post(`/api/ab-testing/tests/${testId}/start`);
      setTest(response.data.test);
      setSuccessMessage('Test started successfully!');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error starting test:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to start test. Please try again.');
      }
    }
  };
  
  const handlePauseTest = async () => {
    try {
      const response = await axios.post(`/api/ab-testing/tests/${testId}/pause`);
      setTest(response.data.test);
      setSuccessMessage('Test paused successfully!');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error pausing test:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to pause test. Please try again.');
      }
    }
  };
  
  const handleCompleteTest = async () => {
    if (!window.confirm('Are you sure you want to complete this test? This will end the test and finalize the results.')) {
      return;
    }

    try {
      const response = await axios.post(`/api/ab-testing/tests/${testId}/complete`);
      setTest(response.data.test);
      setSuccessMessage('Test completed successfully!');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error completing test:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to complete test. Please try again.');
      }
    }
  };
  
  const getTestStatusLabel = (status) => {
    switch (status) {
      case 'draft':
        return 'Draft';
      case 'running':
        return 'Running';
      case 'paused':
        return 'Paused';
      case 'completed':
        return 'Completed';
      default:
        return 'Unknown';
    }
  };
  
  const getTestStatusClass = (status) => {
    switch (status) {
      case 'draft':
        return 'status-draft';
      case 'running':
        return 'status-running';
      case 'paused':
        return 'status-paused';
      case 'completed':
        return 'status-completed';
      default:
        return '';
    }
  };
  
  const getConversionGoalLabel = (goal) => {
    switch (goal) {
      case 'pageView':
        return 'Page View';
      case 'buttonClick':
        return 'Button Click';
      case 'formSubmission':
        return 'Form Submission';
      case 'purchase':
        return 'Purchase';
      case 'custom':
        return 'Custom';
      default:
        return goal;
    }
  };
  
  if (loading) {
    return (
      <div className="ab-test-details loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading test details...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="ab-test-details error">
        <div className="error-icon">
          <i className="fas fa-exclamation-circle"></i>
        </div>
        <h2>Error</h2>
        <p>{error}</p>
        <Link to="/ab-testing" className="btn btn-primary">
          Back to A/B Tests
        </Link>
      </div>
    );
  }
  
  if (!test) {
    return (
      <div className="ab-test-details error">
        <div className="error-icon">
          <i className="fas fa-exclamation-circle"></i>
        </div>
        <h2>Test Not Found</h2>
        <p>The requested A/B test could not be found.</p>
        <Link to="/ab-testing" className="btn btn-primary">
          Back to A/B Tests
        </Link>
      </div>
    );
  }
  
  return (
    <div className="ab-test-details">
      <div className="details-header">
        <div className="header-content">
          <h1>{test.name}</h1>
          {test.description && <p className="test-description">{test.description}</p>}
          <div className="test-meta">
            <div className={`status-badge ${getTestStatusClass(test.status)}`}>
              {getTestStatusLabel(test.status)}
            </div>
            <div className="meta-item">
              <i className="fas fa-calendar-alt"></i>
              Created: {new Date(test.createdAt).toLocaleDateString()}
            </div>
            {test.startDate && (
              <div className="meta-item">
                <i className="fas fa-play-circle"></i>
                Started: {new Date(test.startDate).toLocaleDateString()}
              </div>
            )}
            {test.endDate && (
              <div className="meta-item">
                <i className="fas fa-flag-checkered"></i>
                Ended: {new Date(test.endDate).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
        <div className="header-actions">
          <Link to="/ab-testing" className="btn btn-outline-secondary">
            <i className="fas fa-arrow-left"></i> Back to Tests
          </Link>
          
          {test.status === 'draft' && (
            <Link to={`/ab-testing/${testId}/edit`} className="btn btn-outline-primary">
              <i className="fas fa-edit"></i> Edit Test
            </Link>
          )}
          
          {test.status === 'draft' && (
            <button 
              className="btn btn-primary"
              onClick={handleStartTest}
            >
              <i className="fas fa-play"></i> Start Test
            </button>
          )}
          
          {test.status === 'running' && (
            <button 
              className="btn btn-warning"
              onClick={handlePauseTest}
            >
              <i className="fas fa-pause"></i> Pause Test
            </button>
          )}
          
          {test.status === 'paused' && (
            <button 
              className="btn btn-primary"
              onClick={handleStartTest}
            >
              <i className="fas fa-play"></i> Resume Test
            </button>
          )}
          
          {(test.status === 'running' || test.status === 'paused') && (
            <button 
              className="btn btn-info"
              onClick={handleCompleteTest}
            >
              <i className="fas fa-check-circle"></i> Complete Test
            </button>
          )}
          
          {test.status !== 'running' && (
            <button 
              className="btn btn-danger"
              onClick={handleDeleteTest}
            >
              <i className="fas fa-trash-alt"></i> Delete Test
            </button>
          )}
        </div>
      </div>
      
      {successMessage && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle"></i> {successMessage}
          <button className="close-btn" onClick={() => setSuccessMessage('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      <div className="details-content">
        <div className="details-section">
          <h2>Test Overview</h2>
          <div className="details-grid">
            <div className="detail-item">
              <div className="detail-label">Test Page</div>
              <div className="detail-value">
                <a href={test.pageUrl} target="_blank" rel="noopener noreferrer" className="detail-link">
                  {test.pageUrl}
                </a>
              </div>
            </div>
            
            {test.targetUrl && (
              <div className="detail-item">
                <div className="detail-label">Target URL</div>
                <div className="detail-value">
                  <a href={test.targetUrl} target="_blank" rel="noopener noreferrer" className="detail-link">
                    {test.targetUrl}
                  </a>
                </div>
              </div>
            )}
            
            <div className="detail-item">
              <div className="detail-label">Conversion Goal</div>
              <div className="detail-value">{getConversionGoalLabel(test.conversionGoal)}</div>
            </div>
            
            {test.conversionUrl && (
              <div className="detail-item">
                <div className="detail-label">Conversion URL</div>
                <div className="detail-value">
                  <a href={test.conversionUrl} target="_blank" rel="noopener noreferrer" className="detail-link">
                    {test.conversionUrl}
                  </a>
                </div>
              </div>
            )}
            
            {test.conversionSelector && (
              <div className="detail-item">
                <div className="detail-label">Conversion Selector</div>
                <div className="detail-value">
                  <code>{test.conversionSelector}</code>
                </div>
              </div>
            )}
            
            <div className="detail-item">
              <div className="detail-label">Number of Variants</div>
              <div className="detail-value">{test.variants.length}</div>
            </div>
            
            {test.status !== 'draft' && (
              <div className="detail-item">
                <div className="detail-label">Total Visits</div>
                <div className="detail-value">
                  {test.variants.reduce((sum, variant) => sum + variant.visits, 0)}
                </div>
              </div>
            )}
            
            {test.status !== 'draft' && (
              <div className="detail-item">
                <div className="detail-label">Total Conversions</div>
                <div className="detail-value">
                  {test.variants.reduce((sum, variant) => sum + variant.conversions, 0)}
                </div>
              </div>
            )}
            
            {test.status === 'completed' && test.winner && (
              <div className="detail-item winner">
                <div className="detail-label">Winning Variant</div>
                <div className="detail-value">
                  <span className="winner-badge">
                    <i className="fas fa-trophy"></i> {test.winner.name}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Test Results Component */}
        {test.status !== 'draft' && (
          <ABTestResults test={test} />
        )}
        
        {/* Variants Section */}
        <div className="details-section">
          <h2>Variants</h2>
          <div className="variants-list">
            {test.variants.map((variant, index) => (
              <div key={index} className={`variant-card ${variant.isControl ? 'control' : ''}`}>
                <div className="variant-header">
                  <div className="variant-title">
                    <h3>{variant.name}</h3>
                    {variant.isControl && <span className="control-badge">Control</span>}
                    {test.winner && test.winner._id === variant._id && (
                      <span className="winner-badge">
                        <i className="fas fa-trophy"></i> Winner
                      </span>
                    )}
                  </div>
                  <div className="variant-traffic">
                    Traffic: {variant.trafficPercentage}%
                  </div>
                </div>
                
                {test.status !== 'draft' && (
                  <div className="variant-stats">
                    <div className="stat-item">
                      <div className="stat-value">{variant.visits}</div>
                      <div className="stat-label">Visits</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">{variant.conversions}</div>
                      <div className="stat-label">Conversions</div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-value">
                        {variant.visits > 0 
                          ? `${((variant.conversions / variant.visits) * 100).toFixed(2)}%` 
                          : '0.00%'}
                      </div>
                      <div className="stat-label">Conversion Rate</div>
                    </div>
                  </div>
                )}
                
                <div className="variant-content">
                  <div className="content-header">
                    <h4>Variant Content</h4>
                    <button 
                      className="btn-preview"
                      onClick={() => window.open(`/ab-testing/preview/${testId}/${variant._id}`, '_blank')}
                    >
                      <i className="fas fa-external-link-alt"></i> Preview
                    </button>
                  </div>
                  <div className="content-preview">
                    <pre>{variant.content}</pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Implementation Code Section */}
        <div className="details-section">
          <h2>Implementation Code</h2>
          <p>Add the following code to your website to implement this A/B test:</p>
          
          <div className="code-snippet">
            <div className="code-header">
              <span>JavaScript</span>
              <button 
                className="btn-copy"
                onClick={() => {
                  navigator.clipboard.writeText(`<script src="https://coursefunnels.com/api/ab-testing/script/${testId}"></script>`);
                  alert('Code copied to clipboard!');
                }}
              >
                <i className="fas fa-copy"></i> Copy
              </button>
            </div>
            <pre><code>{`<script src="https://coursefunnels.com/api/ab-testing/script/${testId}"></script>`}</code></pre>
          </div>
          
          <div className="implementation-notes">
            <h3>Implementation Notes</h3>
            <ul>
              <li>Add this script to the <code>&lt;head&gt;</code> section of your website.</li>
              <li>The script will automatically handle variant selection and display.</li>
              <li>Conversion tracking is handled automatically based on your conversion goal settings.</li>
              <li>For custom conversion goals, you'll need to call the conversion tracking function manually.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ABTestDetails;
