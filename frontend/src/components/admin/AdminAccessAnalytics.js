import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './AdminAccessAnalytics.css';
import './AdminDashboard.css';

/**
 * AdminAccessAnalytics - Component for analyzing platform access metrics
 * 
 * Features:
 * - View user access statistics across the platform
 * - Filter by date range, school, and user type
 * - Visualize access patterns with charts
 * - Export analytics data
 * - Monitor peak usage times
 */
const AdminAccessAnalytics = () => {
  const { t } = useTranslation('admin');
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState('last30days');
  const [userType, setUserType] = useState('all');
  const [schoolFilter, setSchoolFilter] = useState('all');

  useEffect(() => {
    // Fetch analytics data
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        // API call would go here
        // const response = await adminService.getAccessAnalytics(dateRange, userType, schoolFilter);
        // setAnalyticsData(response.data);
        
        // Mock data for now
        setTimeout(() => {
          setAnalyticsData({
            totalVisits: 24875,
            uniqueUsers: 3254,
            averageSessionTime: '12m 34s',
            bounceRate: '23.5%',
            peakHours: '14:00 - 16:00',
            deviceBreakdown: {
              desktop: 68,
              mobile: 27,
              tablet: 5
            },
            dailyVisits: [
              { date: '2025-05-21', visits: 720 },
              { date: '2025-05-22', visits: 830 },
              { date: '2025-05-23', visits: 790 },
              { date: '2025-05-24', visits: 650 },
              { date: '2025-05-25', visits: 580 },
              { date: '2025-05-26', visits: 810 },
              { date: '2025-05-27', visits: 920 },
              { date: '2025-05-28', visits: 890 },
              { date: '2025-05-29', visits: 940 },
              { date: '2025-05-30', visits: 1020 },
              { date: '2025-05-31', visits: 880 },
              { date: '2025-06-01', visits: 740 },
              { date: '2025-06-02', visits: 820 },
              { date: '2025-06-03', visits: 850 },
              { date: '2025-06-04', visits: 910 },
              { date: '2025-06-05', visits: 870 },
              { date: '2025-06-06', visits: 760 },
              { date: '2025-06-07', visits: 680 },
              { date: '2025-06-08', visits: 720 },
              { date: '2025-06-09', visits: 840 },
              { date: '2025-06-10', visits: 910 },
              { date: '2025-06-11', visits: 950 },
              { date: '2025-06-12', visits: 980 },
              { date: '2025-06-13', visits: 1050 },
              { date: '2025-06-14', visits: 890 },
              { date: '2025-06-15', visits: 780 },
              { date: '2025-06-16', visits: 850 },
              { date: '2025-06-17', visits: 920 },
              { date: '2025-06-18', visits: 970 },
              { date: '2025-06-19', visits: 1030 }
            ],
            topPages: [
              { page: '/courses/web-development', visits: 3245 },
              { page: '/courses/data-science', visits: 2876 },
              { page: '/student/dashboard', visits: 2543 },
              { page: '/courses/mobile-app-development', visits: 1987 },
              { page: '/instructor/dashboard', visits: 1654 }
            ],
            userTypeBreakdown: {
              students: 78,
              instructors: 12,
              schoolAdmins: 6,
              affiliates: 4
            },
            schoolBreakdown: [
              { name: 'Tech Academy', users: 1245 },
              { name: 'Design School', users: 876 },
              { name: 'Business Institute', users: 654 },
              { name: 'Language Center', users: 479 }
            ]
          });
          setLoading(false);
        }, 1000);
      } catch (err) {
        setError('Failed to load analytics data');
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [dateRange, userType, schoolFilter]);

  const handleDateRangeChange = (e) => {
    setDateRange(e.target.value);
  };

  const handleUserTypeChange = (e) => {
    setUserType(e.target.value);
  };

  const handleSchoolFilterChange = (e) => {
    setSchoolFilter(e.target.value);
  };

  // Render bar chart for daily visits
  const renderDailyVisitsChart = () => {
    if (!analyticsData || !analyticsData.dailyVisits) return null;
    
    const maxVisits = Math.max(...analyticsData.dailyVisits.map(day => day.visits));
    
    return (
      <div className="chart daily-visits-chart">
        <h3>{t('admin.dailyVisits', 'Daily Visits')}</h3>
        <div className="chart-container">
          {analyticsData.dailyVisits.map((day, index) => (
            <div key={index} className="chart-bar-container">
              <div 
                className="chart-bar" 
                style={{ height: `${(day.visits / maxVisits) * 100}%` }}
                title={`${day.date}: ${day.visits} visits`}
              ></div>
              <div className="chart-label">
                {new Date(day.date).getDate()}
              </div>
            </div>
          ))}
        </div>
        <div className="chart-x-axis">
          <span>{new Date(analyticsData.dailyVisits[0].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
          <span>{new Date(analyticsData.dailyVisits[analyticsData.dailyVisits.length - 1].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
        </div>
      </div>
    );
  };

  // Render donut chart for device breakdown
  const renderDeviceBreakdownChart = () => {
    if (!analyticsData || !analyticsData.deviceBreakdown) return null;
    
    return (
      <div className="chart device-breakdown-chart">
        <h3>{t('admin.deviceBreakdown', 'Device Breakdown')}</h3>
        <div className="donut-chart-container">
          <div className="donut-chart">
            <div className="donut-segment desktop" style={{ '--percentage': `${analyticsData.deviceBreakdown.desktop}%` }}></div>
            <div className="donut-segment mobile" style={{ '--percentage': `${analyticsData.deviceBreakdown.mobile}%` }}></div>
            <div className="donut-segment tablet" style={{ '--percentage': `${analyticsData.deviceBreakdown.tablet}%` }}></div>
          </div>
          <div className="donut-legend">
            <div className="legend-item">
              <span className="legend-color desktop"></span>
              <span className="legend-label">Desktop ({analyticsData.deviceBreakdown.desktop}%)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color mobile"></span>
              <span className="legend-label">Mobile ({analyticsData.deviceBreakdown.mobile}%)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color tablet"></span>
              <span className="legend-label">Tablet ({analyticsData.deviceBreakdown.tablet}%)</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render donut chart for user type breakdown
  const renderUserTypeBreakdownChart = () => {
    if (!analyticsData || !analyticsData.userTypeBreakdown) return null;
    
    return (
      <div className="chart user-type-chart">
        <h3>{t('admin.userTypeBreakdown', 'User Type Breakdown')}</h3>
        <div className="donut-chart-container">
          <div className="donut-chart">
            <div className="donut-segment students" style={{ '--percentage': `${analyticsData.userTypeBreakdown.students}%` }}></div>
            <div className="donut-segment instructors" style={{ '--percentage': `${analyticsData.userTypeBreakdown.instructors}%` }}></div>
            <div className="donut-segment school-admins" style={{ '--percentage': `${analyticsData.userTypeBreakdown.schoolAdmins}%` }}></div>
            <div className="donut-segment affiliates" style={{ '--percentage': `${analyticsData.userTypeBreakdown.affiliates}%` }}></div>
          </div>
          <div className="donut-legend">
            <div className="legend-item">
              <span className="legend-color students"></span>
              <span className="legend-label">Students ({analyticsData.userTypeBreakdown.students}%)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color instructors"></span>
              <span className="legend-label">Instructors ({analyticsData.userTypeBreakdown.instructors}%)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color school-admins"></span>
              <span className="legend-label">School Admins ({analyticsData.userTypeBreakdown.schoolAdmins}%)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color affiliates"></span>
              <span className="legend-label">Affiliates ({analyticsData.userTypeBreakdown.affiliates}%)</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-component">
      <div className="admin-header">
        <h2>{t('admin.accessAnalytics', 'Access Analytics')}</h2>
        <p>{t('admin.accessAnalyticsDesc', 'Monitor and analyze platform usage and access patterns')}</p>
      </div>

      {loading ? (
        <div className="loading-indicator">Loading analytics data...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="admin-content">
          <div className="analytics-filters">
            <div className="filter-group">
              <label>{t('admin.dateRange', 'Date Range')}:</label>
              <select value={dateRange} onChange={handleDateRangeChange}>
                <option value="last7days">{t('admin.last7Days', 'Last 7 Days')}</option>
                <option value="last30days">{t('admin.last30Days', 'Last 30 Days')}</option>
                <option value="last90days">{t('admin.last90Days', 'Last 90 Days')}</option>
                <option value="thisYear">{t('admin.thisYear', 'This Year')}</option>
              </select>
            </div>
            <div className="filter-group">
              <label>{t('admin.userType', 'User Type')}:</label>
              <select value={userType} onChange={handleUserTypeChange}>
                <option value="all">{t('admin.allUsers', 'All Users')}</option>
                <option value="students">{t('admin.students', 'Students')}</option>
                <option value="instructors">{t('admin.instructors', 'Instructors')}</option>
                <option value="schoolAdmins">{t('admin.schoolAdmins', 'School Admins')}</option>
              </select>
            </div>
            <div className="filter-group">
              <label>{t('admin.school', 'School')}:</label>
              <select value={schoolFilter} onChange={handleSchoolFilterChange}>
                <option value="all">{t('admin.allSchools', 'All Schools')}</option>
                <option value="techAcademy">{t('admin.techAcademy', 'Tech Academy')}</option>
                <option value="designSchool">{t('admin.designSchool', 'Design School')}</option>
                <option value="businessInstitute">{t('admin.businessInstitute', 'Business Institute')}</option>
              </select>
            </div>
            <button className="export-button">
              {t('admin.exportData', 'Export Data')}
            </button>
          </div>

          <div className="analytics-summary">
            <div className="summary-card">
              <div className="summary-title">{t('admin.totalVisits', 'Total Visits')}</div>
              <div className="summary-value">{analyticsData.totalVisits.toLocaleString()}</div>
            </div>
            <div className="summary-card">
              <div className="summary-title">{t('admin.uniqueUsers', 'Unique Users')}</div>
              <div className="summary-value">{analyticsData.uniqueUsers.toLocaleString()}</div>
            </div>
            <div className="summary-card">
              <div className="summary-title">{t('admin.avgSessionTime', 'Avg. Session Time')}</div>
              <div className="summary-value">{analyticsData.averageSessionTime}</div>
            </div>
            <div className="summary-card">
              <div className="summary-title">{t('admin.bounceRate', 'Bounce Rate')}</div>
              <div className="summary-value">{analyticsData.bounceRate}</div>
            </div>
          </div>

          <div className="analytics-charts">
            {renderDailyVisitsChart()}
            <div className="charts-row">
              {renderDeviceBreakdownChart()}
              {renderUserTypeBreakdownChart()}
            </div>
          </div>

          <div className="analytics-tables">
            <div className="analytics-table">
              <h3>{t('admin.topPages', 'Top Pages')}</h3>
              <table>
                <thead>
                  <tr>
                    <th>{t('admin.page', 'Page')}</th>
                    <th>{t('admin.visits', 'Visits')}</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.topPages.map((page, index) => (
                    <tr key={index}>
                      <td>{page.page}</td>
                      <td>{page.visits.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="analytics-table">
              <h3>{t('admin.schoolBreakdown', 'School Breakdown')}</h3>
              <table>
                <thead>
                  <tr>
                    <th>{t('admin.school', 'School')}</th>
                    <th>{t('admin.users', 'Users')}</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.schoolBreakdown.map((school, index) => (
                    <tr key={index}>
                      <td>{school.name}</td>
                      <td>{school.users.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAccessAnalytics;
