import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaFileAlt,
  FaChartBar,
  FaChartLine,
  FaChartPie,
  FaDownload,
  FaCalendarAlt,
  FaFilter,
  FaSearch,
  FaUsers,
  FaGraduationCap,
  FaDollarSign,
  FaBuilding,
  FaEye,
  FaPlay,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaArrowUp,
  FaArrowDown,
  FaMinus,
  FaSync,
  FaPrint,
  FaShare,
  FaCog,
  FaExpand,
  FaCompress,
  FaTable,
  FaMicrochip,
  FaList,
  FaThLarge,
  FaDatabase,
  FaServer,
  FaNetworkWired,
  FaShieldAlt,
  FaEnvelope,
  FaBell,
  FaUserClock,
  FaBookOpen,
  FaVideo,
  FaQuestionCircle,
  FaCertificate,
  FaStar,
  FaComments,
  FaHeart,
  FaThumbsUp,
  FaFlag
} from 'react-icons/fa';
import '../../styles/components/superadmin-dashboard.css';

const SuperadminReports = () => {
  const { t } = useTranslation();
  const [activeReport, setActiveReport] = useState('overview');
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState({});
  const [filters, setFilters] = useState({
    tenant: 'all',
    status: 'all',
    category: 'all'
  });
  const [viewMode, setViewMode] = useState('charts');
  const [expandedChart, setExpandedChart] = useState(null);

  useEffect(() => {
    fetchReportData();
  }, [activeReport, dateRange, filters]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const mockData = {
        overview: {
          totalRevenue: 125000,
          revenueGrowth: 12.5,
          totalUsers: 2847,
          userGrowth: 8.3,
          totalCourses: 156,
          courseGrowth: 15.2,
          totalTenants: 5,
          tenantGrowth: 0,
          activeUsers: 1923,
          courseCompletions: 892,
          averageRating: 4.6,
          supportTickets: 23
        },
        revenue: {
          totalRevenue: 125000,
          monthlyRevenue: [
            { month: 'Jan', amount: 18500, subscriptions: 45, oneTime: 12300 },
            { month: 'Feb', amount: 22100, subscriptions: 52, oneTime: 15600 },
            { month: 'Mar', amount: 19800, subscriptions: 48, oneTime: 13200 },
            { month: 'Apr', amount: 25600, subscriptions: 58, oneTime: 17800 },
            { month: 'May', amount: 23400, subscriptions: 55, oneTime: 16100 },
            { month: 'Jun', amount: 27200, subscriptions: 62, oneTime: 18900 }
          ],
          revenueByTenant: [
            { name: 'TechEdu Academy', amount: 45000, percentage: 36 },
            { name: 'EduCorp', amount: 32000, percentage: 25.6 },
            { name: 'SkillBuilder', amount: 28000, percentage: 22.4 },
            { name: 'GlobalLearn', amount: 15000, percentage: 12 },
            { name: 'LearnHub', amount: 5000, percentage: 4 }
          ],
          subscriptionTypes: [
            { type: 'Premium', count: 156, revenue: 78000 },
            { type: 'Standard', count: 234, revenue: 35100 },
            { type: 'Basic', count: 89, revenue: 11900 }
          ]
        },
        users: {
          totalUsers: 2847,
          newUsers: [
            { date: '2024-01-21', count: 12 },
            { date: '2024-01-22', count: 18 },
            { date: '2024-01-23', count: 15 },
            { date: '2024-01-24', count: 22 },
            { date: '2024-01-25', count: 19 },
            { date: '2024-01-26', count: 25 },
            { date: '2024-01-27', count: 21 }
          ],
          usersByRole: [
            { role: 'Students', count: 2156, percentage: 75.7 },
            { role: 'Instructors', count: 456, percentage: 16.0 },
            { role: 'Admins', count: 235, percentage: 8.3 }
          ],
          usersByTenant: [
            { name: 'TechEdu Academy', users: 892, active: 756 },
            { name: 'EduCorp', users: 654, active: 523 },
            { name: 'SkillBuilder', users: 578, active: 445 },
            { name: 'GlobalLearn', users: 423, active: 312 },
            { name: 'LearnHub', users: 300, active: 187 }
          ],
          engagement: {
            dailyActiveUsers: 1923,
            weeklyActiveUsers: 2456,
            monthlyActiveUsers: 2847,
            averageSessionDuration: 45,
            bounceRate: 23.5
          }
        },
        courses: {
          totalCourses: 156,
          coursesByCategory: [
            { category: 'Technology', count: 45, enrollments: 1234 },
            { category: 'Business', count: 32, enrollments: 987 },
            { category: 'Design', count: 28, enrollments: 756 },
            { category: 'Marketing', count: 25, enrollments: 654 },
            { category: 'Health', count: 18, enrollments: 432 },
            { category: 'Other', count: 8, enrollments: 234 }
          ],
          topCourses: [
            { title: 'Advanced React Development', enrollments: 234, rating: 4.8, revenue: 11700 },
            { title: 'Digital Marketing Mastery', enrollments: 198, rating: 4.6, revenue: 9900 },
            { title: 'UI/UX Design Fundamentals', enrollments: 176, rating: 4.7, revenue: 8800 },
            { title: 'Python for Data Science', enrollments: 156, rating: 4.5, revenue: 7800 },
            { title: 'Business Strategy', enrollments: 134, rating: 4.4, revenue: 6700 }
          ],
          completionRates: {
            overall: 68.5,
            byCategory: [
              { category: 'Technology', rate: 72.3 },
              { category: 'Business', rate: 65.8 },
              { category: 'Design', rate: 71.2 },
              { category: 'Marketing', rate: 63.4 },
              { category: 'Health', rate: 69.7 }
            ]
          }
        },
        system: {
          serverMetrics: {
            uptime: 99.8,
            cpuUsage: 45.2,
            memoryUsage: 68.7,
            diskUsage: 32.1,
            networkTraffic: 1.2
          },
          databaseMetrics: {
            connections: 23,
            maxConnections: 100,
            queryTime: 12.5,
            slowQueries: 3,
            cacheHitRate: 94.5
          },
          errorLogs: [
            { timestamp: '2024-01-27T14:30:00Z', level: 'error', message: 'Database connection timeout', count: 2 },
            { timestamp: '2024-01-27T12:15:00Z', level: 'warning', message: 'High memory usage detected', count: 1 },
            { timestamp: '2024-01-27T10:45:00Z', level: 'error', message: 'Payment gateway timeout', count: 3 }
          ],
          securityEvents: [
            { timestamp: '2024-01-27T15:20:00Z', type: 'failed_login', ip: '192.168.1.100', count: 5 },
            { timestamp: '2024-01-27T13:10:00Z', type: 'suspicious_activity', ip: '10.0.0.50', count: 2 },
            { timestamp: '2024-01-27T11:30:00Z', type: 'rate_limit_exceeded', ip: '172.16.0.25', count: 8 }
          ]
        }
      };
      
      setReportData(mockData);
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = (format) => {
    // Simulate export functionality
    console.log(`Exporting ${activeReport} report as ${format}`);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (num) => {
    return `${num.toFixed(1)}%`;
  };

  const getGrowthIcon = (growth) => {
    if (growth > 0) return <FaArrowUp className="text-green-500" />;
    if (growth < 0) return <FaArrowDown className="text-red-500" />;
    return <FaMinus className="text-gray-500" />;
  };

  const getGrowthColor = (growth) => {
    if (growth > 0) return 'text-green-600';
    if (growth < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const reportTypes = [
    { id: 'overview', label: 'Overview', icon: FaChartBar },
    { id: 'revenue', label: 'Revenue', icon: FaDollarSign },
    { id: 'users', label: 'Users', icon: FaUsers },
    { id: 'courses', label: 'Courses', icon: FaGraduationCap },
    { id: 'system', label: 'System', icon: FaServer }
  ];

  const dateRanges = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: '1y', label: 'Last year' },
    { value: 'custom', label: 'Custom range' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="superadmin-reports">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">
            <FaFileAlt className="title-icon" />
            {t('superadmin.reports.title', 'Reports & Analytics')}
          </h1>
          <div className="header-actions">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="date-range-select"
            >
              {dateRanges.map(range => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
            <button className="btn btn-secondary">
              <FaSync className="mr-2" />
              Refresh
            </button>
            <div className="export-dropdown">
              <button className="btn btn-primary dropdown-toggle">
                <FaDownload className="mr-2" />
                Export
              </button>
              <div className="dropdown-menu">
                <button onClick={() => handleExportReport('pdf')}>PDF</button>
                <button onClick={() => handleExportReport('excel')}>Excel</button>
                <button onClick={() => handleExportReport('csv')}>CSV</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Navigation */}
      <div className="report-navigation">
        <div className="report-tabs">
          {reportTypes.map(report => {
            const IconComponent = report.icon;
            return (
              <button
                key={report.id}
                className={`report-tab ${activeReport === report.id ? 'active' : ''}`}
                onClick={() => setActiveReport(report.id)}
              >
                <IconComponent className="tab-icon" />
                {report.label}
              </button>
            );
          })}
        </div>
        
        <div className="view-controls">
          <button
            className={`view-btn ${viewMode === 'charts' ? 'active' : ''}`}
            onClick={() => setViewMode('charts')}
          >
            <FaChartBar />
          </button>
          <button
            className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
          >
            <FaTable />
          </button>
        </div>
      </div>

      {/* Report Content */}
      <div className="report-content">
        {/* Overview Report */}
        {activeReport === 'overview' && (
          <div className="overview-report">
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-header">
                  <FaDollarSign className="metric-icon revenue" />
                  <span className="metric-title">Total Revenue</span>
                </div>
                <div className="metric-value">
                  {formatCurrency(reportData.overview?.totalRevenue || 0)}
                </div>
                <div className="metric-growth">
                  {getGrowthIcon(reportData.overview?.revenueGrowth || 0)}
                  <span className={getGrowthColor(reportData.overview?.revenueGrowth || 0)}>
                    {formatPercentage(reportData.overview?.revenueGrowth || 0)}
                  </span>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <FaUsers className="metric-icon users" />
                  <span className="metric-title">Total Users</span>
                </div>
                <div className="metric-value">
                  {formatNumber(reportData.overview?.totalUsers || 0)}
                </div>
                <div className="metric-growth">
                  {getGrowthIcon(reportData.overview?.userGrowth || 0)}
                  <span className={getGrowthColor(reportData.overview?.userGrowth || 0)}>
                    {formatPercentage(reportData.overview?.userGrowth || 0)}
                  </span>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <FaGraduationCap className="metric-icon courses" />
                  <span className="metric-title">Total Courses</span>
                </div>
                <div className="metric-value">
                  {formatNumber(reportData.overview?.totalCourses || 0)}
                </div>
                <div className="metric-growth">
                  {getGrowthIcon(reportData.overview?.courseGrowth || 0)}
                  <span className={getGrowthColor(reportData.overview?.courseGrowth || 0)}>
                    {formatPercentage(reportData.overview?.courseGrowth || 0)}
                  </span>
                </div>
              </div>

              <div className="metric-card">
                <div className="metric-header">
                  <FaBuilding className="metric-icon tenants" />
                  <span className="metric-title">Active Tenants</span>
                </div>
                <div className="metric-value">
                  {formatNumber(reportData.overview?.totalTenants || 0)}
                </div>
                <div className="metric-growth">
                  {getGrowthIcon(reportData.overview?.tenantGrowth || 0)}
                  <span className={getGrowthColor(reportData.overview?.tenantGrowth || 0)}>
                    {formatPercentage(reportData.overview?.tenantGrowth || 0)}
                  </span>
                </div>
              </div>
            </div>

            <div className="secondary-metrics">
              <div className="secondary-metric">
                <FaUserClock className="secondary-icon" />
                <div className="secondary-content">
                  <span className="secondary-value">{formatNumber(reportData.overview?.activeUsers || 0)}</span>
                  <span className="secondary-label">Active Users</span>
                </div>
              </div>
              
              <div className="secondary-metric">
                <FaCheckCircle className="secondary-icon" />
                <div className="secondary-content">
                  <span className="secondary-value">{formatNumber(reportData.overview?.courseCompletions || 0)}</span>
                  <span className="secondary-label">Course Completions</span>
                </div>
              </div>
              
              <div className="secondary-metric">
                <FaStar className="secondary-icon" />
                <div className="secondary-content">
                  <span className="secondary-value">{reportData.overview?.averageRating || 0}</span>
                  <span className="secondary-label">Average Rating</span>
                </div>
              </div>
              
              <div className="secondary-metric">
                <FaQuestionCircle className="secondary-icon" />
                <div className="secondary-content">
                  <span className="secondary-value">{formatNumber(reportData.overview?.supportTickets || 0)}</span>
                  <span className="secondary-label">Support Tickets</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Revenue Report */}
        {activeReport === 'revenue' && (
          <div className="revenue-report">
            <div className="report-section">
              <h3 className="section-title">Monthly Revenue Trend</h3>
              <div className="chart-container">
                <div className="revenue-chart">
                  {reportData.revenue?.monthlyRevenue?.map((item, index) => (
                    <div key={index} className="revenue-bar">
                      <div 
                        className="bar" 
                        style={{ height: `${(item.amount / 30000) * 100}%` }}
                      ></div>
                      <span className="bar-label">{item.month}</span>
                      <span className="bar-value">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Revenue by Tenant</h3>
              <div className="tenant-revenue-list">
                {reportData.revenue?.revenueByTenant?.map((tenant, index) => (
                  <div key={index} className="tenant-revenue-item">
                    <div className="tenant-info">
                      <span className="tenant-name">{tenant.name}</span>
                      <span className="tenant-percentage">{formatPercentage(tenant.percentage)}</span>
                    </div>
                    <div className="revenue-bar-container">
                      <div 
                        className="revenue-bar-fill" 
                        style={{ width: `${tenant.percentage}%` }}
                      ></div>
                    </div>
                    <span className="tenant-amount">{formatCurrency(tenant.amount)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Subscription Types</h3>
              <div className="subscription-grid">
                {reportData.revenue?.subscriptionTypes?.map((sub, index) => (
                  <div key={index} className="subscription-card">
                    <div className="subscription-header">
                      <span className="subscription-type">{sub.type}</span>
                      <span className="subscription-count">{sub.count} users</span>
                    </div>
                    <div className="subscription-revenue">
                      {formatCurrency(sub.revenue)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users Report */}
        {activeReport === 'users' && (
          <div className="users-report">
            <div className="report-section">
              <h3 className="section-title">User Growth</h3>
              <div className="user-growth-chart">
                {reportData.users?.newUsers?.map((item, index) => (
                  <div key={index} className="growth-bar">
                    <div 
                      className="bar" 
                      style={{ height: `${(item.count / 30) * 100}%` }}
                    ></div>
                    <span className="bar-label">{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <span className="bar-value">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Users by Role</h3>
              <div className="role-distribution">
                {reportData.users?.usersByRole?.map((role, index) => (
                  <div key={index} className="role-item">
                    <div className="role-info">
                      <span className="role-name">{role.role}</span>
                      <span className="role-count">{formatNumber(role.count)}</span>
                    </div>
                    <div className="role-bar">
                      <div 
                        className="role-fill" 
                        style={{ width: `${role.percentage}%` }}
                      ></div>
                    </div>
                    <span className="role-percentage">{formatPercentage(role.percentage)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Users by Tenant</h3>
              <div className="tenant-users-table">
                <table>
                  <thead>
                    <tr>
                      <th>Tenant</th>
                      <th>Total Users</th>
                      <th>Active Users</th>
                      <th>Activity Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.users?.usersByTenant?.map((tenant, index) => (
                      <tr key={index}>
                        <td>{tenant.name}</td>
                        <td>{formatNumber(tenant.users)}</td>
                        <td>{formatNumber(tenant.active)}</td>
                        <td>{formatPercentage((tenant.active / tenant.users) * 100)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Courses Report */}
        {activeReport === 'courses' && (
          <div className="courses-report">
            <div className="report-section">
              <h3 className="section-title">Courses by Category</h3>
              <div className="category-grid">
                {reportData.courses?.coursesByCategory?.map((category, index) => (
                  <div key={index} className="category-card">
                    <div className="category-header">
                      <span className="category-name">{category.category}</span>
                      <span className="category-count">{category.count} courses</span>
                    </div>
                    <div className="category-enrollments">
                      {formatNumber(category.enrollments)} enrollments
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Top Performing Courses</h3>
              <div className="top-courses-table">
                <table>
                  <thead>
                    <tr>
                      <th>Course Title</th>
                      <th>Enrollments</th>
                      <th>Rating</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.courses?.topCourses?.map((course, index) => (
                      <tr key={index}>
                        <td>{course.title}</td>
                        <td>{formatNumber(course.enrollments)}</td>
                        <td>
                          <div className="rating">
                            <FaStar className="star-icon" />
                            {course.rating}
                          </div>
                        </td>
                        <td>{formatCurrency(course.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Completion Rates</h3>
              <div className="completion-rates">
                <div className="overall-completion">
                  <span className="completion-label">Overall Completion Rate</span>
                  <span className="completion-value">{formatPercentage(reportData.courses?.completionRates?.overall || 0)}</span>
                </div>
                <div className="category-completions">
                  {reportData.courses?.completionRates?.byCategory?.map((category, index) => (
                    <div key={index} className="category-completion">
                      <span className="category-name">{category.category}</span>
                      <div className="completion-bar">
                        <div 
                          className="completion-fill" 
                          style={{ width: `${category.rate}%` }}
                        ></div>
                      </div>
                      <span className="completion-rate">{formatPercentage(category.rate)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* System Report */}
        {activeReport === 'system' && (
          <div className="system-report">
            <div className="report-section">
              <h3 className="section-title">Server Metrics</h3>
              <div className="metrics-grid">
                <div className="metric-item">
                  <FaServer className="metric-icon" />
                  <div className="metric-content">
                    <span className="metric-label">Uptime</span>
                    <span className="metric-value">{formatPercentage(reportData.system?.serverMetrics?.uptime || 0)}</span>
                  </div>
                </div>
                
                <div className="metric-item">
                  <FaMicrochip className="metric-icon" />
                  <div className="metric-content">
                    <span className="metric-label">CPU Usage</span>
                    <span className="metric-value">{formatPercentage(reportData.system?.serverMetrics?.cpuUsage || 0)}</span>
                  </div>
                </div>
                
                <div className="metric-item">
                  <FaDatabase className="metric-icon" />
                  <div className="metric-content">
                    <span className="metric-label">Memory Usage</span>
                    <span className="metric-value">{formatPercentage(reportData.system?.serverMetrics?.memoryUsage || 0)}</span>
                  </div>
                </div>
                
                <div className="metric-item">
                  <FaNetworkWired className="metric-icon" />
                  <div className="metric-content">
                    <span className="metric-label">Network Traffic</span>
                    <span className="metric-value">{reportData.system?.serverMetrics?.networkTraffic || 0} GB/s</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Database Performance</h3>
              <div className="database-metrics">
                <div className="db-metric">
                  <span className="db-label">Active Connections</span>
                  <span className="db-value">
                    {reportData.system?.databaseMetrics?.connections || 0} / {reportData.system?.databaseMetrics?.maxConnections || 0}
                  </span>
                </div>
                <div className="db-metric">
                  <span className="db-label">Average Query Time</span>
                  <span className="db-value">{reportData.system?.databaseMetrics?.queryTime || 0}ms</span>
                </div>
                <div className="db-metric">
                  <span className="db-label">Cache Hit Rate</span>
                  <span className="db-value">{formatPercentage(reportData.system?.databaseMetrics?.cacheHitRate || 0)}</span>
                </div>
                <div className="db-metric">
                  <span className="db-label">Slow Queries</span>
                  <span className="db-value">{reportData.system?.databaseMetrics?.slowQueries || 0}</span>
                </div>
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Recent Error Logs</h3>
              <div className="error-logs">
                {reportData.system?.errorLogs?.map((log, index) => (
                  <div key={index} className={`log-item ${log.level}`}>
                    <div className="log-timestamp">
                      {new Date(log.timestamp).toLocaleString()}
                    </div>
                    <div className="log-message">{log.message}</div>
                    <div className="log-count">{log.count}x</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Security Events</h3>
              <div className="security-events">
                {reportData.system?.securityEvents?.map((event, index) => (
                  <div key={index} className="security-event">
                    <div className="event-type">{event.type.replace('_', ' ')}</div>
                    <div className="event-ip">{event.ip}</div>
                    <div className="event-timestamp">
                      {new Date(event.timestamp).toLocaleString()}
                    </div>
                    <div className="event-count">{event.count}x</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperadminReports;