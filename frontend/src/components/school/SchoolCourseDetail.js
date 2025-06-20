import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FaArrowLeft,
  FaEdit,
  FaChalkboardTeacher,
  FaUserGraduate,
  FaStar,
  FaClock,
  FaCalendarAlt,
  FaChartLine,
  FaBook,
  FaMoneyBillWave,
  FaGraduationCap,
  FaCheck,
  FaTimes,
  FaEllipsisV,
  FaSpinner,
  FaExclamationTriangle
} from 'react-icons/fa';
import { getCourseById, approveCourse, rejectCourse, updateCourseStatus } from '../../services/schoolService';

const SchoolCourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  const [course, setCourse] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(false);

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const fetchCourseData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const courseData = await getCourseById(id);
      
      if (!courseData) {
        setError('Course not found');
        return;
      }
      
      setCourse(courseData.data || {
        id: id,
        title: 'Advanced React Development',
        description: 'Learn advanced React concepts including hooks, context, and performance optimization.',
        instructor: {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@example.com',
          avatar: 'https://picsum.photos/seed/instructor1/100',
          rating: 4.8,
          totalStudents: 245
        },
        status: 'pending_approval',
        category: 'Web Development',
        level: 'Advanced',
        duration: '12 weeks',
        price: 299,
        enrolledStudents: 0,
        maxStudents: 50,
        rating: 0,
        totalRatings: 0,
        createdAt: '2024-01-15',
        updatedAt: '2024-01-20',
        modules: [
          {
            id: 1,
            title: 'Introduction to Advanced React',
            lessons: 5,
            duration: '2 hours'
          },
          {
            id: 2,
            title: 'React Hooks Deep Dive',
            lessons: 8,
            duration: '3 hours'
          },
          {
            id: 3,
            title: 'Context API and State Management',
            lessons: 6,
            duration: '2.5 hours'
          }
        ],
        analytics: {
          views: 156,
          enrollmentRate: 0,
          completionRate: 0,
          averageRating: 0
        }
      });
    } catch (err) {
      console.error('Error fetching course data:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async () => {
    setActionInProgress(true);
    try {
      await approveCourse(id);
      setCourse(prev => ({ ...prev, status: 'approved' }));
      alert(t('course.approveSuccess', 'Course approved successfully'));
    } catch (err) {
      console.error('Error approving course:', err);
      alert(t('course.approveError', 'Error approving course'));
    } finally {
      setActionInProgress(false);
    }
  };

  const handleReject = async () => {
    const reason = prompt(t('course.rejectReason', 'Please provide a reason for rejection:'));
    if (!reason) return;

    setActionInProgress(true);
    try {
      await rejectCourse(id, reason);
      setCourse(prev => ({ ...prev, status: 'rejected', rejectionReason: reason }));
      alert(t('course.rejectSuccess', 'Course rejected successfully'));
    } catch (err) {
      console.error('Error rejecting course:', err);
      alert(t('course.rejectError', 'Error rejecting course'));
    } finally {
      setActionInProgress(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending_approval: { color: 'yellow', text: t('status.pending', 'Pending Approval') },
      approved: { color: 'green', text: t('status.approved', 'Approved') },
      rejected: { color: 'red', text: t('status.rejected', 'Rejected') },
      published: { color: 'blue', text: t('status.published', 'Published') },
      draft: { color: 'gray', text: t('status.draft', 'Draft') }
    };

    const config = statusConfig[status] || statusConfig.draft;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium bg-${config.color}-100 text-${config.color}-800`}>
        {config.text}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="animate-spin h-8 w-8 text-blue-600" />
        <span className="ml-2">{t('loading', 'Loading...')}</span>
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
            onClick={() => navigate('/school/courses')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.backToCourses', 'Back to Courses')}
          </button>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('course.notFound', 'Course not found')}</h2>
          <Link
            to="/school/courses"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.backToCourses', 'Back to Courses')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="school-course-detail p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link
              to="/school/courses"
              className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg"
            >
              <FaArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
              <div className="flex items-center mt-2 space-x-4">
                {getStatusBadge(course.status)}
                <span className="text-sm text-gray-600">
                  {t('course.category', 'Category')}: {course.category}
                </span>
                <span className="text-sm text-gray-600">
                  {t('course.level', 'Level')}: {course.level}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {course.status === 'pending_approval' && (
              <>
                <button
                  onClick={handleApprove}
                  disabled={actionInProgress}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center"
                >
                  {actionInProgress ? <FaSpinner className="animate-spin mr-2" /> : <FaCheck className="mr-2" />}
                  {t('actions.approve', 'Approve')}
                </button>
                <button
                  onClick={handleReject}
                  disabled={actionInProgress}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center"
                >
                  {actionInProgress ? <FaSpinner className="animate-spin mr-2" /> : <FaTimes className="mr-2" />}
                  {t('actions.reject', 'Reject')}
                </button>
              </>
            )}
            <Link
              to={`/school/courses/${id}/edit`}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <FaEdit className="mr-2" />
              {t('actions.edit', 'Edit')}
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: t('tabs.overview', 'Overview') },
              { id: 'content', label: t('tabs.content', 'Content') },
              { id: 'students', label: t('tabs.students', 'Students') },
              { id: 'analytics', label: t('tabs.analytics', 'Analytics') }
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
      <div className="bg-white rounded-lg shadow-md">
        {activeTab === 'overview' && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Course Info */}
              <div className="lg:col-span-2">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('course.description', 'Course Description')}
                </h3>
                <p className="text-gray-700 mb-6">{course.description}</p>

                {/* Course Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <FaUserGraduate className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">{t('stats.enrolled', 'Enrolled')}</p>
                    <p className="text-lg font-semibold text-gray-900">{course.enrolledStudents}</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <FaClock className="h-6 w-6 text-green-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">{t('stats.duration', 'Duration')}</p>
                    <p className="text-lg font-semibold text-gray-900">{course.duration}</p>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <FaMoneyBillWave className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">{t('stats.price', 'Price')}</p>
                    <p className="text-lg font-semibold text-gray-900">${course.price}</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <FaStar className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">{t('stats.rating', 'Rating')}</p>
                    <p className="text-lg font-semibold text-gray-900">{course.rating || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Instructor Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('course.instructor', 'Instructor')}
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <img
                      src={course.instructor.avatar}
                      alt={course.instructor.name}
                      className="h-12 w-12 rounded-full mr-3"
                    />
                    <div>
                      <p className="font-medium text-gray-900">{course.instructor.name}</p>
                      <p className="text-sm text-gray-600">{course.instructor.email}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{t('instructor.rating', 'Rating')}:</span>
                      <span className="text-sm font-medium">{course.instructor.rating}/5</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{t('instructor.students', 'Total Students')}:</span>
                      <span className="text-sm font-medium">{course.instructor.totalStudents}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'content' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t('course.modules', 'Course Modules')}
            </h3>
            <div className="space-y-4">
              {course.modules.map((module, index) => (
                <div key={module.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {index + 1}. {module.title}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {module.lessons} {t('course.lessons', 'lessons')} • {module.duration}
                      </p>
                    </div>
                    <FaBook className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t('course.enrolledStudents', 'Enrolled Students')}
            </h3>
            {course.enrolledStudents === 0 ? (
              <div className="text-center py-8">
                <FaUserGraduate className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">{t('course.noStudents', 'No students enrolled yet')}</p>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">{t('course.studentsWillShow', 'Student list will be displayed here once students enroll')}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t('course.analytics', 'Course Analytics')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <FaChartLine className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">{t('analytics.views', 'Views')}</p>
                <p className="text-lg font-semibold text-gray-900">{course.analytics.views}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <FaUserGraduate className="h-6 w-6 text-green-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">{t('analytics.enrollmentRate', 'Enrollment Rate')}</p>
                <p className="text-lg font-semibold text-gray-900">{course.analytics.enrollmentRate}%</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <FaGraduationCap className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">{t('analytics.completionRate', 'Completion Rate')}</p>
                <p className="text-lg font-semibold text-gray-900">{course.analytics.completionRate}%</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <FaStar className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">{t('analytics.averageRating', 'Avg Rating')}</p>
                <p className="text-lg font-semibold text-gray-900">{course.analytics.averageRating || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SchoolCourseDetail;