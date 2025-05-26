import React, {useState, useEffect, useCallback} from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import './ABTestingDashboard.css';

const ABTestingDashboard = () => {
  const location = useLocation();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  

const handleDeleteTest = useCallback(async (testId) => { {
    if (!window.confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`/api/ab-testing/tests/${testId}`);
      
      // Update the tests list
      setTests(tests.filter(test => test._id !== testId));
      
      setSuccessMessage('Test deleted successfully.');
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
    } catch (err) {
      console.error('Error deleting test:', err);
      
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to delete test. Please try again.');
      }
    }
  }, []);\n\nconst fetchTests = useCallback(async () => { {
    try {
      setLoading(true);
      const response = await axios.get('/api/ab-testing/tests');
      setTests(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching A/B tests:', err);
      setError('Failed to load A/B tests. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);\n\n  useEffect(() => {
    // Check for success message from location state
    if (location.state && location.state.success && location.state.message) {
      setSuccessMessage(location.state.message);
      
      // Clear the success message after 5 seconds
      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [location]);

  useEffect(() => {
    fetchTests();
  }, []);

  

  

  const handleStartTest = async (testId) => {
    try {
      const response = await axios.post(`/api/ab-testing/tests/${testId}/start`);
      
      // Update the test in the list
      setTests(tests.map(test => 
        test._id === testId ? response.data.test : test
      ));
      
      setSuccessMessage('Test started successfully.');
      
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

  const handlePauseTest = async (testId) => {
    try {
      const response = await axios.post(`/api/ab-testing/tests/${testId}/pause`);
      
      // Update the test in the list
      setTests(tests.map(test => 
        test._id === testId ? response.data.test : test
      ));
      
      setSuccessMessage('Test paused successfully.');
      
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

  const handleCompleteTest = async (testId) => {
    if (!window.confirm('Are you sure you want to complete this test? This will end the test and finalize the results.')) {
      return;
    }

    try {
      const response = await axios.post(`/api/ab-testing/tests/${testId}/complete`);
      
      // Update the test in the list
      setTests(tests.map(test => 
        test._id === testId ? response.data.test : test
      ));
      
      setSuccessMessage('Test completed successfully.');
      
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

  const handleFilterChange = (e) => {
    setFilterStatus(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  // Filter and sort tests
  const filteredTests = tests
    .filter(test => {
      // Filter by status
      if (filterStatus !== 'all' && test.status !== filterStatus) {
        return false;
      }
      
      // Filter by search term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          test.name.toLowerCase().includes(term) ||
          (test.description && test.description.toLowerCase().includes(term)) ||
          test.pageUrl.toLowerCase().includes(term)
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      // Sort by selected field
      let valueA, valueB;
      
      if (sortBy === 'name') {
        valueA = a.name.toLowerCase();
        valueB = b.name.toLowerCase();
      } else if (sortBy === 'status') {
        valueA = a.status;
        valueB = b.status;
      } else if (sortBy === 'createdAt') {
        valueA = new Date(a.createdAt);
        valueB = new Date(b.createdAt);
      } else if (sortBy === 'startDate') {
        valueA = a.startDate ? new Date(a.startDate) : new Date(9999, 11, 31);
        valueB = b.startDate ? new Date(b.startDate) : new Date(9999, 11, 31);
      } else {
        valueA = new Date(a.updatedAt);
        valueB = new Date(b.updatedAt);
      }
      
      // Apply sort order
      if (sortOrder === 'asc') {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });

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
      <div className="ab-testing-dashboard loading">
        <div className="spinner">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
        <p>Loading A/B tests...</p>
      </div>
    );
  }

  return (
    <div className="ab-testing-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>A/B Testing</h1>
          <p>Create and manage A/B tests to optimize your conversion rates.</p>
        </div>
        <div className="header-actions">
          <Link to="/marketing" className="btn btn-outline-secondary">
            <i className="fas fa-arrow-left"></i> Back to Marketing
          </Link>
          <Link to="/ab-testing/create" className="btn btn-primary">
            <i className="fas fa-plus"></i> Create New Test
          </Link>
        </div>
      </div>
      
      {error && (
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-circle"></i> {error}
          <button className="close-btn" onClick={() => setError('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      {successMessage && (
        <div className="alert alert-success">
          <i className="fas fa-check-circle"></i> {successMessage}
          <button className="close-btn" onClick={() => setSuccessMessage('')}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
      
      <div className="dashboard-filters">
        <div className="filter-group">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search tests..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        </div>
        
        <div className="filter-group">
          <select 
            value={filterStatus} 
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="running">Running</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
          </select>
          
          <select 
            value={sortBy} 
            onChange={handleSortChange}
            className="filter-select"
          >
            <option value="updatedAt">Sort by Last Updated</option>
            <option value="createdAt">Sort by Created Date</option>
            <option value="startDate">Sort by Start Date</option>
            <option value="name">Sort by Name</option>
            <option value="status">Sort by Status</option>
          </select>
          
          <button 
            className="sort-order-btn" 
            onClick={toggleSortOrder}
            title={sortOrder === 'asc' ? 'Ascending Order' : 'Descending Order'}
          >
            <i className={`fas fa-sort-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>
          </button>
        </div>
      </div>
      
      {filteredTests.length === 0 ? (
        <div className="empty-tests">
          {searchTerm || filterStatus !== 'all' ? (
            <>
              <i className="fas fa-search"></i>
              <p>No tests match your search criteria.</p>
              <button 
                className="btn btn-outline-primary"
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('all');
                }}
              >
                Clear Filters
              </button>
            </>
          ) : (
            <>
              <i className="fas fa-flask"></i>
              <p>You haven't created any A/B tests yet.</p>
              <Link to="/ab-testing/create" className="btn btn-primary">
                Create Your First Test
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="tests-table">
          <div className="table-header">
            <div className="table-cell test-name">Test Name</div>
            <div className="table-cell test-status">Status</div>
            <div className="table-cell test-page">Test Page</div>
            <div className="table-cell test-goal">Conversion Goal</div>
            <div className="table-cell test-variants">Variants</div>
            <div className="table-cell test-dates">Dates</div>
            <div className="table-cell test-actions">Actions</div>
          </div>
          
          {filteredTests.map(test => (
            <div key={test._id} className="table-row">
              <div className="table-cell test-name">
                <Link to={`/ab-testing/${test._id}`} className="test-name-link">
                  {test.name}
                </Link>
                {test.description && (
                  <div className="test-description">{test.description}</div>
                )}
              </div>
              
              <div className="table-cell test-status">
                <span className={`status-badge ${getTestStatusClass(test.status)}`}>
                  {getTestStatusLabel(test.status)}
                </span>
              </div>
              
              <div className="table-cell test-page">
                <a href={test.pageUrl} target="_blank" rel="noopener noreferrer" className="page-url">
                  {test.pageUrl.replace(/^https?:\/\//, '').replace(/^www\./, '')}
                </a>
              </div>
              
              <div className="table-cell test-goal">
                {getConversionGoalLabel(test.conversionGoal)}
              </div>
              
              <div className="table-cell test-variants">
                <div className="variants-count">
                  {test.variants.length} variants
                </div>
                {test.status === 'completed' && test.winner && (
                  <div className="winner-badge">
                    <i className="fas fa-trophy"></i> Winner selected
                  </div>
                )}
              </div>
              
              <div className="table-cell test-dates">
                {test.startDate ? (
                  <div className="date-info">
                    <div className="date-label">Started:</div>
                    <div className="date-value">{new Date(test.startDate).toLocaleDateString()}</div>
                  </div>
                ) : (
                  <div className="date-info">
                    <div className="date-label">Created:</div>
                    <div className="date-value">{new Date(test.createdAt).toLocaleDateString()}</div>
                  </div>
                )}
                
                {test.endDate && (
                  <div className="date-info">
                    <div className="date-label">Ended:</div>
                    <div className="date-value">{new Date(test.endDate).toLocaleDateString()}</div>
                  </div>
                )}
              </div>
              
              <div className="table-cell test-actions">
                <div className="action-buttons">
                  <Link 
                    to={`/ab-testing/${test._id}`} 
                    className="btn-action view"
                    title="View Test"
                  >
                    <i className="fas fa-eye"></i>
                  </Link>
                  
                  {test.status === 'draft' && (
                    <Link 
                      to={`/ab-testing/${test._id}/edit`} 
                      className="btn-action edit"
                      title="Edit Test"
                    >
                      <i className="fas fa-edit"></i>
                    </Link>
                  )}
                  
                  {test.status === 'draft' && (
                    <button 
                      className="btn-action start"
                      title="Start Test"
                      onClick={() => handleStartTest(test._id)}
                    >
                      <i className="fas fa-play"></i>
                    </button>
                  )}
                  
                  {test.status === 'running' && (
                    <button 
                      className="btn-action pause"
                      title="Pause Test"
                      onClick={() => handlePauseTest(test._id)}
                    >
                      <i className="fas fa-pause"></i>
                    </button>
                  )}
                  
                  {test.status === 'paused' && (
                    <button 
                      className="btn-action resume"
                      title="Resume Test"
                      onClick={() => handleStartTest(test._id)}
                    >
                      <i className="fas fa-play"></i>
                    </button>
                  )}
                  
                  {(test.status === 'running' || test.status === 'paused') && (
                    <button 
                      className="btn-action complete"
                      title="Complete Test"
                      onClick={() => handleCompleteTest(test._id)}
                    >
                      <i className="fas fa-check-circle"></i>
                    </button>
                  )}
                  
                  {test.status !== 'running' && (
                    <button 
                      className="btn-action delete"
                      title="Delete Test"
                      onClick={() => handleDeleteTest(test._id)}
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="dashboard-info">
        <div className="info-card">
          <div className="info-icon">
            <i className="fas fa-lightbulb"></i>
          </div>
          <div className="info-content">
            <h3>What is A/B Testing?</h3>
            <p>
              A/B testing (also known as split testing) is a method of comparing two versions of a webpage or app against each other to determine which one performs better.
            </p>
            <a href="https://www.example.com/ab-testing-guide" target="_blank" rel="noopener noreferrer" className="info-link">
              Learn more about A/B testing
            </a>
          </div>
        </div>
        
        <div className="info-card">
          <div className="info-icon">
            <i className="fas fa-chart-line"></i>
          </div>
          <div className="info-content">
            <h3>Best Practices</h3>
            <ul>
              <li>Test one element at a time for clear results</li>
              <li>Run tests for at least two weeks</li>
              <li>Ensure you have enough traffic for statistical significance</li>
              <li>Always have a clear hypothesis before testing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ABTestingDashboard;
