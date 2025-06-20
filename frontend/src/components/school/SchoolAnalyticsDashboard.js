import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FaChartLine,
  FaUsers,
  FaBook,
  FaDollarSign,
  FaGraduationCap,
  FaChalkboardTeacher,
  FaTrendingUp,
  FaTrendingDown,
  FaCalendarAlt,
  FaDownload,
  FaFilter,
  FaSpinner,
  FaExclamationTriangle,
  FaEye,
  FaClock,
  FaStar,
  FaUserGraduate
} from 'react-icons/fa';
import { getSchoolAnalytics, exportAnalyticsReport } from '../../services/schoolService';

const SchoolAnalyticsDashboard = () => {
  const { t } = useTranslation('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, [selectedPeriod]);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const analyticsData = await getSchoolAnalytics(selectedPeriod);
      
      setAnalytics(analyticsData.data || {
        overview: {
          totalStudents: 1247,
          totalInstructors: 89,
          totalCourses: 156,
          totalRevenue: 125750,
          activeStudents: 1089,
          completedCourses: 342,
          averageRating: 4.6,
          enrollmentRate: 78.5
        },
        trends: {
          students: {
            current: 1247,
            previous: 1156,
            growth: 7.9
          },
          revenue: {
            current: 125750,
            previous: 118200,
            growth: 6.4
          },
          courses: {
            current: 156,
            previous: 142,
            growth: 9.9
          },
          satisfaction: {
            current: 4.6,
            previous: 4.4,
            growth: 4.5
          }
        },
        studentMetrics: {
          enrollmentsByMonth: [
            { month: 'Jan', enrollments: 89 },
            { month: 'Feb', enrollments: 124 },
            { month: 'Mar', enrollments: 156 },
            { month: 'Apr', enrollments: 178 },
            { month: 'May', enrollments: 203 },
            { month: 'Jun', enrollments: 189 }
          ],
          completionRates: {
            overall: 85.2,
            byCategory: [
              { category: 'Web Development', rate: 88.5 },
              { category: 'Data Science', rate: 82.1 },
              { category: 'Mobile Development', rate: 86.7 },
              { category: 'Design', rate: 91.3 },
              { category: 'Business', rate: 79.8 }
            ]
          },
          demographics: {
            ageGroups: [
              { group: '18-24', count: 312, percentage: 25.0 },
              { group: '25-34', count: 498, percentage: 39.9 },
              { group: '35-44', count: 287, percentage: 23.0 },
              { group: '45-54', count: 112, percentage: 9.0 },
              { group: '55+', count: 38, percentage: 3.1 }
            ],
            locations: [
              { country: 'United States', count: 456, percentage: 36.6 },
              { country: 'Canada', count: 234, percentage: 18.8 },
              { country: 'United Kingdom', count: 189, percentage: 15.2 },
              { country: 'Australia', count: 156, percentage: 12.5 },
              { country: 'Germany', count: 123, percentage: 9.9 },
              { country: 'Others', count: 89, percentage: 7.1 }
            ]
          }
        },
        courseMetrics: {
          popularCourses: [
            { id: 1, title: 'Advanced React Development', enrollments: 234, rating: 4.8 },
            { id: 2, title: 'Python for Data Science', enrollments: 198, rating: 4.7 },
            { id: 3, title: 'Full Stack Web Development', enrollments: 176, rating: 4.6 },
            { id: 4, title: 'Mobile App Development', enrollments: 145, rating: 4.5 },
            { id: 5, title: 'UI/UX Design Fundamentals', enrollments: 132, rating: 4.9 }
          ],
          categoryPerformance: [
            { category: 'Web Development', courses: 45, students: 567, revenue: 45600 },
            { category: 'Data Science', courses: 32, students: 423, revenue: 38700 },
            { category: 'Mobile Development', courses: 28, students: 345, revenue: 29800 },
            { category: 'Design', courses: 25, students: 298, revenue: 25400 },
            { category: 'Business', courses: 26, students: 234, revenue: 21200 }
          ]
        },
        instructorMetrics: {
          topInstructors: [
            { id: 1, name: 'Jane Doe', courses: 8, students: 245, rating: 4.9, earnings: 15750 },
            { id: 2, name: 'John Smith', courses: 6, students: 198, rating: 4.8, earnings: 12400 },
            { id: 3, name: 'Alice Johnson', courses: 7, students: 176, rating: 4.7, earnings: 11200 },
            { id: 4, name: 'Bob Wilson', courses: 5, students: 145, rating: 4.6, earnings: 9800 },
            { id: 5, name: 'Carol Brown', courses: 4, students: 132, rating: 4.8, earnings: 8900 }
          ],
          performance: {
            averageRating: 4.6,
            totalEarnings: 89450,
            averageStudentsPerInstructor: 14.0,
            retentionRate: 92.3
          }
        },
        revenueMetrics: {
          monthlyRevenue: [
            { month: 'Jan', revenue: 18500 },
            { month: 'Feb', revenue: 22300 },
            { month: 'Mar', revenue: 25600 },
            { month: 'Apr', revenue: 28900 },
            { month: 'May', revenue: 31200 },
            { month: 'Jun', revenue: 29800 }
          ],
          revenueByCategory: [
            { category: 'Web Development', revenue: 45600, percentage: 36.3 },
            { category: 'Data Science', revenue: 38700, percentage: 30.8 },
            { category: 'Mobile Development', revenue: 29800, percentage: 23.7 },
            { category: 'Design', revenue: 25400, percentage: 20.2 },
            { category: 'Business', revenue: 21200, percentage: 16.9 }
          ]
        }
      });
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportReport = async () => {
    setIsExporting(true);
    try {
      await exportAnalyticsReport(selectedPeriod);
      alert(t('export.success', 'Analytics report exported successfully'));
    } catch (err) {
      console.error('Error exporting report:', err);
      alert(t('export.error', 'Error exporting analytics report'));
    } finally {
      setIsExporting(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getTrendIcon = (growth) => {
    return growth > 0 ? (
      <FaTrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <FaTrendingDown className="h-4 w-4 text-red-600" />
    );
  };

  const getTrendColor = (growth) => {
    return growth > 0 ? 'text-green-600' : 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
        <span className="ml-2">{t('loading', 'Loading analytics...')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <FaExclamationTriangle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('error.title', 'Error')}</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="school-analytics-dashboard p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('title', 'Analytics Dashboard')}</h1>
            <p className="text-gray-600 mt-1">{t('subtitle', 'Comprehensive school performance metrics')}</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="7d">{t('periods.7d', 'Last 7 days')}</option>
              <option value="30d">{t('periods.30d', 'Last 30 days')}</option>
              <option value="90d">{t('periods.90d', 'Last 90 days')}</option>
              <option value="1y">{t('periods.1y', 'Last year')}</option>
            </select>
            <button
              onClick={handleExportReport}
              disabled={isExporting}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
            >
              {isExporting ? <FaSpinner className="animate-spin mr-2" /> : <FaDownload className="mr-2" />}
              {t('actions.export', 'Export Report')}
            </button>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('overview.totalStudents', 'Total Students')}</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalStudents.toLocaleString()}</p>
              <div className="flex items-center mt-2">
                {getTrendIcon(analytics.trends.students.growth)}
                <span className={`text-sm ml-1 ${getTrendColor(analytics.trends.students.growth)}`}>
                  {formatPercentage(analytics.trends.students.growth)}
                </span>
              </div>
            </div>
            <FaUsers className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('overview.totalRevenue', 'Total Revenue')}</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics.overview.totalRevenue)}</p>
              <div className="flex items-center mt-2">
                {getTrendIcon(analytics.trends.revenue.growth)}
                <span className={`text-sm ml-1 ${getTrendColor(analytics.trends.revenue.growth)}`}>
                  {formatPercentage(analytics.trends.revenue.growth)}
                </span>
              </div>
            </div>
            <FaDollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('overview.totalCourses', 'Total Courses')}</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalCourses}</p>
              <div className="flex items-center mt-2">
                {getTrendIcon(analytics.trends.courses.growth)}
                <span className={`text-sm ml-1 ${getTrendColor(analytics.trends.courses.growth)}`}>
                  {formatPercentage(analytics.trends.courses.growth)}
                </span>
              </div>
            </div>
            <FaBook className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('overview.averageRating', 'Average Rating')}</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.overview.averageRating}/5</p>
              <div className="flex items-center mt-2">
                {getTrendIcon(analytics.trends.satisfaction.growth)}
                <span className={`text-sm ml-1 ${getTrendColor(analytics.trends.satisfaction.growth)}`}>
                  {formatPercentage(analytics.trends.satisfaction.growth)}
                </span>
              </div>
            </div>
            <FaStar className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: t('tabs.overview', 'Overview') },
              { id: 'students', label: t('tabs.students', 'Students') },
              { id: 'courses', label: t('tabs.courses', 'Courses') },
              { id: 'instructors', label: t('tabs.instructors', 'Instructors') },
              { id: 'revenue', label: t('tabs.revenue', 'Revenue') }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Key Metrics */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('overview.keyMetrics', 'Key Metrics')}</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('metrics.activeStudents', 'Active Students')}</span>
                  <span className="font-medium">{analytics.overview.activeStudents.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('metrics.completedCourses', 'Completed Courses')}</span>
                  <span className="font-medium">{analytics.overview.completedCourses}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('metrics.enrollmentRate', 'Enrollment Rate')}</span>
                  <span className="font-medium">{analytics.overview.enrollmentRate}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('metrics.totalInstructors', 'Total Instructors')}</span>
                  <span className="font-medium">{analytics.overview.totalInstructors}</span>
                </div>
              </div>
            </div>

            {/* Monthly Enrollments Chart Placeholder */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('charts.monthlyEnrollments', 'Monthly Enrollments')}</h3>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <FaChartLine className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">{t('charts.placeholder', 'Chart visualization would be displayed here')}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Completion Rates by Category */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('students.completionRates', 'Completion Rates by Category')}</h3>
              <div className="space-y-3">
                {analytics.studentMetrics.completionRates.byCategory.map((category, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{category.category}</span>
                      <span className="font-medium">{category.rate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${category.rate}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Demographics */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('students.demographics', 'Student Demographics')}</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">{t('demographics.ageGroups', 'Age Groups')}</h4>
                  <div className="space-y-2">
                    {analytics.studentMetrics.demographics.ageGroups.map((group, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-600">{group.group}</span>
                        <span className="font-medium">{group.count} ({group.percentage}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Popular Courses */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('courses.popular', 'Most Popular Courses')}</h3>
              <div className="space-y-4">
                {analytics.courseMetrics.popularCourses.map((course, index) => (
                  <div key={course.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{course.title}</p>
                      <div className="flex items-center mt-1">
                        <FaUsers className="h-3 w-3 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-600">{course.enrollments} students</span>
                        <FaStar className="h-3 w-3 text-yellow-500 ml-3 mr-1" />
                        <span className="text-sm text-gray-600">{course.rating}</span>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-blue-600">#{index + 1}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Performance */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('courses.categoryPerformance', 'Category Performance')}</h3>
              <div className="space-y-4">
                {analytics.courseMetrics.categoryPerformance.map((category, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-3">
                    <h4 className="font-medium text-gray-900">{category.category}</h4>
                    <div className="grid grid-cols-3 gap-4 mt-2 text-sm">
                      <div>
                        <p className="text-gray-600">{t('category.courses', 'Courses')}</p>
                        <p className="font-medium">{category.courses}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">{t('category.students', 'Students')}</p>
                        <p className="font-medium">{category.students}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">{t('category.revenue', 'Revenue')}</p>
                        <p className="font-medium">{formatCurrency(category.revenue)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'instructors' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Instructors */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('instructors.top', 'Top Performing Instructors')}</h3>
              <div className="space-y-4">
                {analytics.instructorMetrics.topInstructors.map((instructor, index) => (
                  <div key={instructor.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{instructor.name}</p>
                      <div className="flex items-center mt-1 space-x-4 text-sm text-gray-600">
                        <span>{instructor.courses} courses</span>
                        <span>{instructor.students} students</span>
                        <div className="flex items-center">
                          <FaStar className="h-3 w-3 text-yellow-500 mr-1" />
                          <span>{instructor.rating}</span>
                        </div>
                      </div>
                    </div>
                    <span className="font-medium text-green-600">{formatCurrency(instructor.earnings)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Instructor Performance */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('instructors.performance', 'Overall Performance')}</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('performance.averageRating', 'Average Rating')}</span>
                  <span className="font-medium">{analytics.instructorMetrics.performance.averageRating}/5</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('performance.totalEarnings', 'Total Earnings')}</span>
                  <span className="font-medium">{formatCurrency(analytics.instructorMetrics.performance.totalEarnings)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('performance.avgStudentsPerInstructor', 'Avg Students/Instructor')}</span>
                  <span className="font-medium">{analytics.instructorMetrics.performance.averageStudentsPerInstructor}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">{t('performance.retentionRate', 'Retention Rate')}</span>
                  <span className="font-medium">{analytics.instructorMetrics.performance.retentionRate}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'revenue' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Revenue Chart Placeholder */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('revenue.monthly', 'Monthly Revenue')}</h3>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center">
                  <FaChartLine className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">{t('charts.placeholder', 'Revenue chart would be displayed here')}</p>
                </div>
              </div>
            </div>

            {/* Revenue by Category */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('revenue.byCategory', 'Revenue by Category')}</h3>
              <div className="space-y-4">
                {analytics.revenueMetrics.revenueByCategory.map((category, index) => (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{category.category}</span>
                      <span className="font-medium">{formatCurrency(category.revenue)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${category.percentage}%` }}
                      ></div>
                    </div>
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

export default SchoolAnalyticsDashboard;