import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FaArrowLeft,
  FaEdit,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaCalendarAlt,
  FaGraduationCap,
  FaBook,
  FaChartLine,
  FaTrophy,
  FaClock,
  FaMapMarkerAlt,
  FaUserCheck,
  FaUserTimes,
  FaSpinner,
  FaExclamationTriangle,
  FaStar,
  FaDownload,
  FaEye
} from 'react-icons/fa';
import { getStudentById, updateStudentStatus, getStudentCourses, getStudentProgress } from '../../services/schoolService';

const SchoolStudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('students');
  const [student, setStudent] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(false);
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState([]);

  useEffect(() => {
    fetchStudentData();
  }, [id]);

  const fetchStudentData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [studentData, coursesData, progressData] = await Promise.all([
        getStudentById(id),
        getStudentCourses(id),
        getStudentProgress(id)
      ]);
      
      if (!studentData) {
        setError('Student not found');
        return;
      }
      
      setStudent(studentData.data || {
        id: id,
        firstName: 'John',
        lastName: 'Smith',
        email: 'john.smith@example.com',
        phone: '+1 (555) 123-4567',
        avatar: 'https://picsum.photos/seed/student1/150',
        status: 'active',
        dateOfBirth: '1995-03-15',
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        enrollmentDate: '2024-01-15',
        lastLoginDate: '2024-01-20',
        totalCourses: 3,
        completedCourses: 1,
        inProgressCourses: 2,
        totalPoints: 1250,
        level: 'Intermediate',
        achievements: [
          { id: 1, name: 'First Course Completed', icon: 'trophy', earnedDate: '2024-01-18' },
          { id: 2, name: 'Quick Learner', icon: 'clock', earnedDate: '2024-01-19' },
          { id: 3, name: 'Active Participant', icon: 'user', earnedDate: '2024-01-20' }
        ],
        gpa: 3.8,
        attendanceRate: 92
      });
      
      setCourses(coursesData?.data || [
        {
          id: 1,
          title: 'Introduction to Web Development',
          instructor: 'Jane Doe',
          status: 'completed',
          progress: 100,
          grade: 'A',
          enrollmentDate: '2024-01-15',
          completionDate: '2024-01-18'
        },
        {
          id: 2,
          title: 'Advanced JavaScript',
          instructor: 'Bob Wilson',
          status: 'in_progress',
          progress: 65,
          grade: null,
          enrollmentDate: '2024-01-16',
          completionDate: null
        },
        {
          id: 3,
          title: 'React Fundamentals',
          instructor: 'Alice Johnson',
          status: 'in_progress',
          progress: 30,
          grade: null,
          enrollmentDate: '2024-01-17',
          completionDate: null
        }
      ]);
      
      setProgress(progressData?.data || [
        { date: '2024-01-15', coursesCompleted: 0, hoursStudied: 2, pointsEarned: 50 },
        { date: '2024-01-16', coursesCompleted: 0, hoursStudied: 3, pointsEarned: 75 },
        { date: '2024-01-17', coursesCompleted: 0, hoursStudied: 4, pointsEarned: 100 },
        { date: '2024-01-18', coursesCompleted: 1, hoursStudied: 5, pointsEarned: 200 },
        { date: '2024-01-19', coursesCompleted: 1, hoursStudied: 3, pointsEarned: 150 },
        { date: '2024-01-20', coursesCompleted: 1, hoursStudied: 4, pointsEarned: 175 }
      ]);
    } catch (err) {
      console.error('Error fetching student data:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setActionInProgress(true);
    try {
      await updateStudentStatus(id, newStatus);
      setStudent(prev => ({ ...prev, status: newStatus }));
      alert(t('student.statusUpdateSuccess', 'Student status updated successfully'));
    } catch (err) {
      console.error('Error updating student status:', err);
      alert(t('student.statusUpdateError', 'Error updating student status'));
    } finally {
      setActionInProgress(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'green', text: t('status.active', 'Active') },
      inactive: { color: 'gray', text: t('status.inactive', 'Inactive') },
      suspended: { color: 'red', text: t('status.suspended', 'Suspended') },
      graduated: { color: 'blue', text: t('status.graduated', 'Graduated') }
    };

    const config = statusConfig[status] || statusConfig.active;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium bg-${config.color}-100 text-${config.color}-800`}>
        {config.text}
      </span>
    );
  };

  const getCourseStatusBadge = (status) => {
    const statusConfig = {
      completed: { color: 'green', text: t('courseStatus.completed', 'Completed') },
      in_progress: { color: 'blue', text: t('courseStatus.inProgress', 'In Progress') },
      not_started: { color: 'gray', text: t('courseStatus.notStarted', 'Not Started') },
      dropped: { color: 'red', text: t('courseStatus.dropped', 'Dropped') }
    };

    const config = statusConfig[status] || statusConfig.not_started;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${config.color}-100 text-${config.color}-800`}>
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
            onClick={() => navigate('/school/students')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.backToStudents', 'Back to Students')}
          </button>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('student.notFound', 'Student not found')}</h2>
          <Link
            to="/school/students"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.backToStudents', 'Back to Students')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="school-student-detail p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link
              to="/school/students"
              className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg"
            >
              <FaArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex items-center">
              <img
                src={student.avatar}
                alt={`${student.firstName} ${student.lastName}`}
                className="h-16 w-16 rounded-full mr-4"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {student.firstName} {student.lastName}
                </h1>
                <div className="flex items-center mt-2 space-x-4">
                  {getStatusBadge(student.status)}
                  <span className="text-sm text-gray-600">
                    {t('student.level', 'Level')}: {student.level}
                  </span>
                  <span className="text-sm text-gray-600">
                    {t('student.gpa', 'GPA')}: {student.gpa}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={student.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={actionInProgress}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="active">{t('status.active', 'Active')}</option>
              <option value="inactive">{t('status.inactive', 'Inactive')}</option>
              <option value="suspended">{t('status.suspended', 'Suspended')}</option>
              <option value="graduated">{t('status.graduated', 'Graduated')}</option>
            </select>
            <Link
              to={`/school/students/${id}/edit`}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <FaEdit className="mr-2" />
              {t('actions.edit', 'Edit')}
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <FaBook className="h-6 w-6 text-blue-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">{t('stats.totalCourses', 'Total Courses')}</p>
          <p className="text-lg font-semibold text-gray-900">{student.totalCourses}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <FaGraduationCap className="h-6 w-6 text-green-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">{t('stats.completed', 'Completed')}</p>
          <p className="text-lg font-semibold text-gray-900">{student.completedCourses}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <FaTrophy className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">{t('stats.points', 'Points')}</p>
          <p className="text-lg font-semibold text-gray-900">{student.totalPoints}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <FaUserCheck className="h-6 w-6 text-purple-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">{t('stats.attendance', 'Attendance')}</p>
          <p className="text-lg font-semibold text-gray-900">{student.attendanceRate}%</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: t('tabs.overview', 'Overview') },
              { id: 'courses', label: t('tabs.courses', 'Courses') },
              { id: 'progress', label: t('tabs.progress', 'Progress') },
              { id: 'achievements', label: t('tabs.achievements', 'Achievements') }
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('student.personalInfo', 'Personal Information')}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <FaEnvelope className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-gray-700">{student.email}</span>
                  </div>
                  <div className="flex items-center">
                    <FaPhone className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-gray-700">{student.phone}</span>
                  </div>
                  <div className="flex items-center">
                    <FaCalendarAlt className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-gray-700">
                      {t('student.dateOfBirth', 'Date of Birth')}: {new Date(student.dateOfBirth).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-start">
                    <FaMapMarkerAlt className="h-4 w-4 text-gray-400 mr-3 mt-1" />
                    <div className="text-gray-700">
                      <p>{student.address.street}</p>
                      <p>{student.address.city}, {student.address.state} {student.address.zipCode}</p>
                      <p>{student.address.country}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Academic Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('student.academicInfo', 'Academic Information')}
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('student.enrollmentDate', 'Enrollment Date')}:</span>
                    <span className="text-gray-900">{new Date(student.enrollmentDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('student.lastLogin', 'Last Login')}:</span>
                    <span className="text-gray-900">{new Date(student.lastLoginDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('student.currentLevel', 'Current Level')}:</span>
                    <span className="text-gray-900">{student.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('student.gpa', 'GPA')}:</span>
                    <span className="text-gray-900">{student.gpa}/4.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('student.attendanceRate', 'Attendance Rate')}:</span>
                    <span className="text-gray-900">{student.attendanceRate}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t('student.enrolledCourses', 'Enrolled Courses')}
            </h3>
            <div className="space-y-4">
              {courses.map((course) => (
                <div key={course.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">{course.title}</h4>
                        {getCourseStatusBadge(course.status)}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {t('course.instructor', 'Instructor')}: {course.instructor}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <span className="text-sm text-gray-600">
                            {t('course.enrolled', 'Enrolled')}: {new Date(course.enrollmentDate).toLocaleDateString()}
                          </span>
                          {course.completionDate && (
                            <span className="text-sm text-gray-600">
                              {t('course.completed', 'Completed')}: {new Date(course.completionDate).toLocaleDateString()}
                            </span>
                          )}
                          {course.grade && (
                            <span className="text-sm font-medium text-gray-900">
                              {t('course.grade', 'Grade')}: {course.grade}
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/school/courses/${course.id}`}
                          className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                        >
                          <FaEye className="mr-1" />
                          {t('actions.view', 'View')}
                        </Link>
                      </div>
                      {course.status !== 'completed' && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                            <span>{t('course.progress', 'Progress')}</span>
                            <span>{course.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${course.progress}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t('student.learningProgress', 'Learning Progress')}
            </h3>
            <div className="space-y-4">
              {progress.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <FaCalendarAlt className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-gray-900">
                        {new Date(item.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-6 text-sm">
                      <div className="text-center">
                        <p className="text-gray-600">{t('progress.coursesCompleted', 'Courses')}</p>
                        <p className="font-medium text-gray-900">{item.coursesCompleted}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-600">{t('progress.hoursStudied', 'Hours')}</p>
                        <p className="font-medium text-gray-900">{item.hoursStudied}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-600">{t('progress.pointsEarned', 'Points')}</p>
                        <p className="font-medium text-gray-900">{item.pointsEarned}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t('student.achievements', 'Achievements')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {student.achievements.map((achievement) => (
                <div key={achievement.id} className="border border-gray-200 rounded-lg p-4 text-center">
                  <FaTrophy className="h-8 w-8 text-yellow-600 mx-auto mb-3" />
                  <h4 className="font-medium text-gray-900 mb-2">{achievement.name}</h4>
                  <p className="text-sm text-gray-600">
                    {t('achievement.earned', 'Earned')}: {new Date(achievement.earnedDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SchoolStudentDetail;