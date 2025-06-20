import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import FunnelService from '../../services/funnel.service';
import { Spinner, Alert, Button } from 'react-bootstrap';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Cell
} from 'recharts';
import './FunnelAnalytics.css';
 


const FunnelAnalytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [funnel, setFunnel] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [conversionGoals, setConversionGoals] = useState([]);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('7d');
  const [activeTab, setActiveTab] = useState('overview');

  
const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch funnel data
      const funnelData = await FunnelService.getFunnel(id);
      setFunnel(funnelData);
      
      // Fetch analytics data
      const analyticsData = await FunnelService.getFunnelAnalytics(id, { timeRange });
      setAnalytics(analyticsData);
      
      // Fetch conversion goals
      const goalsData = await FunnelService.getFunnelConversionGoals(id);
      setConversionGoals(goalsData);
    } catch (err) {
      console.error('Error fetching funnel data:', err);
      setError(err.response?.data?.message || 'Failed to load funnel data');
    } finally {
      setLoading(false);
    }
  }, [id, timeRange]);
  
  // Define chart colors
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    fetchData();
  }, [id, timeRange, fetchData]);

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
  };
  
  const handleAddGoal = () => {
    // Create a new goal with default values
    const newGoal = {
      id: `goal-${Date.now()}`,
      name: 'New Goal',
      type: 'page_view',
      target: '',
      value: 0
    };
    
    setConversionGoals([...conversionGoals, newGoal]);
  };

  const handleUpdateGoal = (index, updates) => {
    const updatedGoals = [...conversionGoals];
    updatedGoals[index] = { ...updatedGoals[index], ...updates };
    setConversionGoals(updatedGoals);
  };
  
  const handleDeleteGoal = (index) => {
    const updatedGoals = [...conversionGoals];
    updatedGoals.splice(index, 1);
    setConversionGoals(updatedGoals);
  };

  const handleSaveGoals = async () => {
    try {
      setSaving(true);
      await FunnelService.updateFunnelConversionGoals(id, conversionGoals);
      setSaving(false);
      // Use a more modern approach instead of alert
      setError({ type: 'success', message: 'Conversion goals saved successfully!' });
      // Refresh data to ensure we have the latest from the server
      fetchData();
    } catch (err) {
      console.error('Error saving conversion goals:', err);
      setError({ type: 'error', message: err.response?.data?.message || 'Failed to save conversion goals' });
      setSaving(false);
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <div className="funnel-analytics error">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/funnels')}>
          Back to Funnels
        </button>
      </div>
    );
  }

  return (
    <div className="funnel-analytics">
      <div className="analytics-header">
        <div className="header-content">
          <h1>{funnel.name} - Analytics</h1>
          <p>Track performance and set conversion goals for your funnel</p>
        </div>
        <div className="header-actions">
          <div className="time-range-selector">
            <button 
              className={`btn btn-sm ${timeRange === '7d' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => handleTimeRangeChange('7d')}
            >
              7 Days
            </button>
            <button 
              className={`btn btn-sm ${timeRange === '30d' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => handleTimeRangeChange('30d')}
            >
              30 Days
            </button>
            <button 
              className={`btn btn-sm ${timeRange === '90d' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => handleTimeRangeChange('90d')}
            >
              90 Days
            </button>
          </div>
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate('/funnels')}
          >
            Back to Funnels
          </button>
        </div>
      </div>

      <div className="analytics-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === 'traffic' ? 'active' : ''}`}
          onClick={() => setActiveTab('traffic')}
        >
          Traffic Sources
        </button>
        <button 
          className={`tab-btn ${activeTab === 'pages' ? 'active' : ''}`}
          onClick={() => setActiveTab('pages')}
        >
          Page Performance
        </button>
        <button 
          className={`tab-btn ${activeTab === 'goals' ? 'active' : ''}`}
          onClick={() => setActiveTab('goals')}
        >
          Conversion Goals
        </button>
      </div>

      <div className="analytics-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="metrics-cards">
              <div className="metric-card">
                <div className="metric-icon visitors">
                  <i className="fas fa-users"></i>
                </div>
                <div className="metric-details">
                  <h3>Total Visitors</h3>
                  <div className="metric-value">{formatNumber(analytics?.overview?.visitors || 0)}</div>
                  <div className={`metric-change ${analytics?.overview?.visitorsTrend > 0 ? 'positive' : analytics?.overview?.visitorsTrend < 0 ? 'negative' : ''}`}>
                    {analytics?.overview?.visitorsTrend > 0 ? '+' : ''}{analytics?.overview?.visitorsTrend}% from previous period
                  </div>
                </div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon conversions">
                  <i className="fas fa-check-circle"></i>
                </div>
                <div className="metric-details">
                  <h3>Conversions</h3>
                  <div className="metric-value">{formatNumber(analytics?.overview?.conversions || 0)}</div>
                  <div className={`metric-change ${analytics?.overview?.conversionsTrend > 0 ? 'positive' : analytics?.overview?.conversionsTrend < 0 ? 'negative' : ''}`}>
                    {analytics?.overview?.conversionsTrend > 0 ? '+' : ''}{analytics?.overview?.conversionsTrend}% from previous period
                  </div>
                </div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon rate">
                  <i className="fas fa-percentage"></i>
                </div>
                <div className="metric-details">
                  <h3>Conversion Rate</h3>
                  <div className="metric-value">{formatPercentage(analytics?.overview?.conversionRate || 0)}</div>
                  <div className={`metric-change ${analytics?.overview?.conversionRateTrend > 0 ? 'positive' : analytics?.overview?.conversionRateTrend < 0 ? 'negative' : ''}`}>
                    {analytics?.overview?.conversionRateTrend > 0 ? '+' : ''}{analytics?.overview?.conversionRateTrend}% from previous period
                  </div>
                </div>
              </div>
              
              <div className="metric-card">
                <div className="metric-icon revenue">
                  <i className="fas fa-dollar-sign"></i>
                </div>
                <div className="metric-details">
                  <h3>Revenue</h3>
                  <div className="metric-value">${formatNumber(analytics?.overview?.revenue || 0)}</div>
                  <div className={`metric-change ${analytics?.overview?.revenueTrend > 0 ? 'positive' : analytics?.overview?.revenueTrend < 0 ? 'negative' : ''}`}>
                    {analytics?.overview?.revenueTrend > 0 ? '+' : ''}{analytics?.overview?.revenueTrend}% from previous period
                  </div>
                </div>
              </div>
            </div>
            
            <div className="chart-container">
              <div className="chart-header">
                <h3>Visitors & Conversions</h3>
              </div>
              <div className="chart-body">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={analytics?.dailyStats || []}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={formatDate} />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="visitors"
                      stroke="#8884d8"
                      name="Visitors"
                      activeDot={{ r: 8 }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="conversions"
                      stroke="#82ca9d"
                      name="Conversions"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="funnel-visualization">
              <div className="chart-header">
                <h3>Funnel Visualization</h3>
              </div>
              <div className="funnel-stages">
                {analytics?.funnelStages?.map((stage, index) => (
                  <div key={stage.pageId} className="funnel-stage">
                    <div className="stage-header">
                      <h4>{stage.title}</h4>
                      <div className="stage-metrics">
                        <span className="stage-visitors">{formatNumber(stage.visitors)} visitors</span>
                        {index > 0 && (
                          <span className="stage-dropoff">
                            {formatPercentage(stage.dropoffRate)} dropoff
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="stage-bar-container">
                      <div 
                        className="stage-bar"
                        style={{ 
                          width: `${stage.conversionRate * 100}%`,
                          backgroundColor: COLORS[index % COLORS.length]
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'traffic' && (
          <div className="traffic-tab">
            <div className="chart-row">
              <div className="chart-container half-width">
                <div className="chart-header">
                  <h3>Traffic Sources</h3>
                </div>
                <div className="chart-body">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics?.trafficSources || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="visitors"
                        nameKey="source"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {(analytics?.trafficSources || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatNumber(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              <div className="chart-container half-width">
                <div className="chart-header">
                  <h3>Devices</h3>
                </div>
                <div className="chart-body">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics?.devices || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="visitors"
                        nameKey="device"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {(analytics?.devices || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatNumber(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            
            <div className="chart-container">
              <div className="chart-header">
                <h3>Referrers</h3>
              </div>
              <div className="chart-body">
                <div className="table-container">
                  <table className="analytics-table">
                    <thead>
                      <tr>
                        <th>Source</th>
                        <th>Visitors</th>
                        <th>Conversions</th>
                        <th>Conversion Rate</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(analytics?.referrers || []).map((referrer) => (
                        <tr key={referrer.source}>
                          <td>{referrer.source}</td>
                          <td>{formatNumber(referrer.visitors)}</td>
                          <td>{formatNumber(referrer.conversions)}</td>
                          <td>{formatPercentage(referrer.conversionRate)}</td>
                          <td>${formatNumber(referrer.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'pages' && (
          <div className="pages-tab">
            <div className="chart-container">
              <div className="chart-header">
                <h3>Page Performance</h3>
              </div>
              <div className="chart-body">
                <div className="table-container">
                  <table className="analytics-table">
                    <thead>
                      <tr>
                        <th>Page</th>
                        <th>Visitors</th>
                        <th>Avg. Time on Page</th>
                        <th>Bounce Rate</th>
                        <th>Conversion Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(analytics?.pagePerformance || []).map((page) => (
                        <tr key={page.pageId}>
                          <td>{page.title}</td>
                          <td>{formatNumber(page.visitors)}</td>
                          <td>{page.avgTimeOnPage}s</td>
                          <td>{formatPercentage(page.bounceRate)}</td>
                          <td>{formatPercentage(page.conversionRate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            
            <div className="chart-container">
              <div className="chart-header">
                <h3>Exit Pages</h3>
              </div>
              <div className="chart-body">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={analytics?.exitPages || []}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="title" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatNumber(value)} />
                    <Legend />
                    <Bar dataKey="exitCount" name="Exit Count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'goals' && (
          <div className="goals-tab">
            <div className="goals-header">
              <h3>Conversion Goals</h3>
              <button 
                className="btn btn-primary"
                onClick={handleAddGoal}
              >
                Add Goal
              </button>
            </div>
            
            <div className="goals-container">
              {conversionGoals.length === 0 ? (
                <div className="empty-goals">
                  <p>No conversion goals set up yet. Add a goal to start tracking conversions.</p>
                </div>
              ) : (
                <div className="goals-list">
                  {conversionGoals.map((goal, index) => (
                    <div key={goal.id} className="goal-item">
                      <div className="goal-header">
                        <input
                          type="text"
                          className="form-control goal-name-input"
                          value={goal.name}
                          onChange={(e) => handleUpdateGoal(index, { name: e.target.value })}
                          placeholder="Goal Name"
                        />
                        <button 
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteGoal(index)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                      
                      <div className="goal-body">
                        <div className="form-group">
                          <label>Goal Type</label>
                          <select
                            className="form-control"
                            value={goal.type}
                            onChange={(e) => handleUpdateGoal(index, { type: e.target.value })}
                          >
                            <option value="page_view">Page View</option>
                            <option value="form_submit">Form Submission</option>
                            <option value="button_click">Button Click</option>
                            <option value="purchase">Purchase</option>
                            <option value="custom_event">Custom Event</option>
                          </select>
                        </div>
                        
                        <div className="form-group">
                          <label>Target</label>
                          {goal.type === 'page_view' ? (
                            <select
                              className="form-control"
                              value={goal.target}
                              onChange={(e) => handleUpdateGoal(index, { target: e.target.value })}
                            >
                              <option value="">Select a page</option>
                              {funnel.pages?.map((page) => (
                                <option key={page.pageId} value={page.pageId}>
                                  {page.title}
                                </option>
                              ))}
                            </select>
                          ) : goal.type === 'form_submit' ? (
                            <select
                              className="form-control"
                              value={goal.target}
                              onChange={(e) => handleUpdateGoal(index, { target: e.target.value })}
                            >
                              <option value="">Select a form</option>
                              <option value="contact_form">Contact Form</option>
                              <option value="signup_form">Signup Form</option>
                              <option value="checkout_form">Checkout Form</option>
                            </select>
                          ) : (
                            <input
                              type="text"
                              className="form-control"
                              value={goal.target}
                              onChange={(e) => handleUpdateGoal(index, { target: e.target.value })}
                              placeholder={
                                goal.type === 'button_click' ? 'Button ID or class' :
                                goal.type === 'purchase' ? 'Product ID or "any"' :
                                'Event name'
                              }
                            />
                          )}
                        </div>
                        
                        <div className="form-group">
                          <label>Goal Value ($)</label>
                          <input
                            type="number"
                            className="form-control"
                            value={goal.value}
                            onChange={(e) => handleUpdateGoal(index, { value: parseFloat(e.target.value) || 0 })}
                            placeholder="0.00"
                            min="0"
                            step="0.01"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="goals-actions">
                <button 
                  className="btn btn-primary"
                  onClick={handleSaveGoals}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Goals'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FunnelAnalytics;
