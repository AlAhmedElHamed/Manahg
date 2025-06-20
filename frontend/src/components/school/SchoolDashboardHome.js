import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  FaSchool,
  FaChalkboardTeacher,
  FaUserGraduate,
  FaBook,
  FaMoneyBillWave,
  FaChartLine,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
  FaPlus,
  FaEye,
  FaUsers,
  FaTrophy
} from 'react-icons/fa';
import { getSchoolStats, getRecentActivity, getSchoolAnalytics } from '../../services/schoolService';

const SchoolDashboardHome = () => {
  const { t } = useTranslation('school');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalTeachers: 0,
      totalStudents: 0,
      totalCourses: 0,
      monthlyRevenue: 0,
      activeEnrollments: 0,
      completionRate: 0
    },
    recentActivity: [],
    analytics: {
      studentGrowth: 0,
      revenueGrowth: 0,
      courseCompletions: 0,
      teacherSatisfaction: 0
    },
    pendingApprovals: [],
    upcomingEvents: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, activityResponse, analyticsResponse] = await Promise.all([
        getSchoolStats(),
        getRecentActivity(),
        getSchoolAnalytics()
      ]);

      setDashboardData({
        stats: statsResponse.data || dashboardData.stats,
        recentActivity: activityResponse.data || [],
        analytics: analyticsResponse.data || dashboardData.analytics,
        pendingApprovals: statsResponse.data?.pendingApprovals || [],
        upcomingEvents: statsResponse.data?.upcomingEvents || []
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message);
      // Use mock data for development
      setDashboardData({
        stats: {
          totalTeachers: 24,
          totalStudents: 486,
          totalCourses: 32,
          monthlyRevenue: 15750,
          activeEnrollments: 1247,
          completionRate: 78
        },
        recentActivity: [
          { id: 1, type: 'enrollment', message: 'New student enrolled in Web Development Course', time: '2 hours ago' },
          { id: 2, type: 'course', message: 'Digital Marketing Course approved', time: '4 hours ago' },
          { id: 3, type: 'teacher', message: 'New instructor Sarah Johnson joined', time: '1 day ago' }
        ],
        analytics: {
          studentGrowth: 12.5,
          revenueGrowth: 8.3,
          courseCompletions: 156,
          teacherSatisfaction: 4.7
        },
        pendingApprovals: [
          { id: 1, type: 'course', title: 'Advanced React Development', instructor: 'John Doe' },
          { id: 2, type: 'teacher', title: 'Teacher Application', name: 'Jane Smith' }
        ],
        upcomingEvents: [
          { id: 1, title: 'Faculty Meeting', date: '2024-01-30', time: '10:00 AM' },
          { id: 2, title: 'Course Review Session', date: '2024-02-01', time: '2:00 PM' }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, change, color = 'blue' }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderLeftColor: `var(--${color}-500)` }}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change && (
            <p className={`text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? '+' : ''}{change}% from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="school-dashboard-home p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <FaSchool className="mr-3 text-blue-600" />
              {t('dashboard.title', 'School Dashboard')}
            </h1>
            <p className="text-gray-600 mt-2">
              {t('dashboard.subtitle', 'Manage your educational institution')}
            </p>
          </div>
          <div className="flex space-x-3">
            <Link
              to="/school/courses/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <FaPlus className="mr-2" />
              {t('actions.addCourse', 'Add Course')}
            </Link>
            <Link
              to="/school/teachers/invite"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
            >
              <FaPlus className="mr-2" />
              {t('actions.inviteTeacher', 'Invite Teacher')}
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={FaChalkboardTeacher}
          title={t('stats.teachers', 'Total Teachers')}
          value={dashboardData.stats.totalTeachers}
          change={dashboardData.analytics.teacherSatisfaction}
          color="blue"
        />
        <StatCard
          icon={FaUserGraduate}
          title={t('stats.students', 'Total Students')}
          value={dashboardData.stats.totalStudents}
          change={dashboardData.analytics.studentGrowth}
          color="green"
        />
        <StatCard
          icon={FaBook}
          title={t('stats.courses', 'Total Courses')}
          value={dashboardData.stats.totalCourses}
          change={5.2}
          color="purple"
        />
        <StatCard
          icon={FaMoneyBillWave}
          title={t('stats.revenue', 'Monthly Revenue')}
          value={`$${dashboardData.stats.monthlyRevenue.toLocaleString()}`}
          change={dashboardData.analytics.revenueGrowth}
          color="yellow"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          icon={FaUsers}
          title={t('stats.activeEnrollments', 'Active Enrollments')}
          value={dashboardData.stats.activeEnrollments}
          color="indigo"
        />
        <StatCard
          icon={FaTrophy}
          title={t('stats.completionRate', 'Completion Rate')}
          value={`${dashboardData.stats.completionRate}%`}
          color="pink"
        />
        <StatCard
          icon={FaChartLine}
          title={t('stats.courseCompletions', 'Course Completions')}
          value={dashboardData.analytics.courseCompletions}
          color="red"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                {t('activity.title', 'Recent Activity')}
              </h2>
              <Link
                to="/school/activity"
                className="text-blue-600 hover:text-blue-800 flex items-center"
              >
                <FaEye className="mr-1" />
                {t('actions.viewAll', 'View All')}
              </Link>
            </div>
            <div className="space-y-4">
              {dashboardData.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    {activity.type === 'enrollment' && <FaUserGraduate className="text-green-600" />}
                    {activity.type === 'course' && <FaBook className="text-blue-600" />}
                    {activity.type === 'teacher' && <FaChalkboardTeacher className="text-purple-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.message}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pending Approvals & Upcoming Events */}
        <div className="space-y-6">
          {/* Pending Approvals */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <FaExclamationTriangle className="mr-2 text-yellow-600" />
                {t('approvals.title', 'Pending Approvals')}
              </h2>
              <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">
                {dashboardData.pendingApprovals.length}
              </span>
            </div>
            <div className="space-y-3">
              {dashboardData.pendingApprovals.map((approval) => (
                <div key={approval.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{approval.title}</p>
                    <p className="text-xs text-gray-600">
                      {approval.type === 'course' ? approval.instructor : approval.name}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button className="text-green-600 hover:text-green-800">
                      <FaCheckCircle />
                    </button>
                    <button className="text-red-600 hover:text-red-800">
                      <FaClock />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                <FaCalendarAlt className="mr-2 text-blue-600" />
                {t('events.title', 'Upcoming Events')}
              </h2>
            </div>
            <div className="space-y-3">
              {dashboardData.upcomingEvents.map((event) => (
                <div key={event.id} className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-900">{event.title}</p>
                  <p className="text-xs text-gray-600">{event.date} at {event.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          {t('quickActions.title', 'Quick Actions')}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/school/courses"
            className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow text-center"
          >
            <FaBook className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">
              {t('quickActions.manageCourses', 'Manage Courses')}
            </p>
          </Link>
          <Link
            to="/school/teachers"
            className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow text-center"
          >
            <FaChalkboardTeacher className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">
              {t('quickActions.manageTeachers', 'Manage Teachers')}
            </p>
          </Link>
          <Link
            to="/school/students"
            className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow text-center"
          >
            <FaUserGraduate className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">
              {t('quickActions.manageStudents', 'Manage Students')}
            </p>
          </Link>
          <Link
            to="/school/analytics"
            className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-shadow text-center"
          >
            <FaChartLine className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">
              {t('quickActions.viewAnalytics', 'View Analytics')}
            </p>
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {t('error.loadingData', 'Error loading dashboard data')}: {error}
        </div>
      )}
    </div>
  );
};

export default SchoolDashboardHome;