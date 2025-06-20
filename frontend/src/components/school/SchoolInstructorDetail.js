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
  FaStar,
  FaClock,
  FaMapMarkerAlt,
  FaUserCheck,
  FaUserTimes,
  FaSpinner,
  FaExclamationTriangle,
  FaDownload,
  FaEye,
  FaChalkboardTeacher,
  FaAward,
  FaUsers,
  FaDollarSign
} from 'react-icons/fa';
import { getInstructorById, updateInstructorStatus, getInstructorCourses, getInstructorStats } from '../../services/schoolService';

const SchoolInstructorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('instructors');
  const [instructor, setInstructor] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(false);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchInstructorData();
  }, [id]);

  const fetchInstructorData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [instructorData, coursesData, statsData] = await Promise.all([
        getInstructorById(id),
        getInstructorCourses(id),
        getInstructorStats(id)
      ]);
      
      if (!instructorData) {
        setError('Instructor not found');
        return;
      }
      
      setInstructor(instructorData.data || {
        id: id,
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane.doe@example.com',
        phone: '+1 (555) 987-6543',
        avatar: 'https://picsum.photos/seed/instructor1/150',
        status: 'active',
        dateOfBirth: '1985-07-22',
        address: {
          street: '456 Oak Ave',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94102',
          country: 'USA'
        },
        hireDate: '2023-09-01',
        lastLoginDate: '2024-01-20',
        department: 'Computer Science',
        specialization: ['Web Development', 'JavaScript', 'React'],
        education: [
          {
            degree: 'Master of Science in Computer Science',
            institution: 'Stanford University',
            year: '2010'
          },
          {
            degree: 'Bachelor of Science in Software Engineering',
            institution: 'UC Berkeley',
            year: '2008'
          }
        ],
        experience: '12 years',
        bio: 'Experienced software developer and educator with a passion for teaching modern web technologies. Specialized in JavaScript, React, and full-stack development.',
        rating: 4.8,
        totalStudents: 245,
        totalCourses: 8,
        activeCourses: 3,
        completedCourses: 5,
        totalEarnings: 15750,
        certifications: [
          { name: 'AWS Certified Solutions Architect', issuer: 'Amazon', year: '2023' },
          { name: 'Google Cloud Professional', issuer: 'Google', year: '2022' },
          { name: 'React Developer Certification', issuer: 'Meta', year: '2021' }
        ]
      });
      
      setCourses(coursesData?.data || [
        {
          id: 1,
          title: 'Advanced React Development',
          status: 'published',
          enrolledStudents: 45,
          maxStudents: 50,
          rating: 4.9,
          totalRatings: 38,
          price: 299,
          createdDate: '2024-01-10',
          lastUpdated: '2024-01-18'
        },
        {
          id: 2,
          title: 'JavaScript Fundamentals',
          status: 'published',
          enrolledStudents: 78,
          maxStudents: 80,
          rating: 4.7,
          totalRatings: 65,
          price: 199,
          createdDate: '2023-12-15',
          lastUpdated: '2024-01-15'
        },
        {
          id: 3,
          title: 'Full Stack Web Development',
          status: 'draft',
          enrolledStudents: 0,
          maxStudents: 60,
          rating: 0,
          totalRatings: 0,
          price: 399,
          createdDate: '2024-01-20',
          lastUpdated: '2024-01-20'
        }
      ]);
      
      setStats(statsData?.data || {
        monthlyEarnings: {
          current: 2850,
          previous: 2650,
          growth: 7.5
        },
        studentSatisfaction: {
          rating: 4.8,
          totalReviews: 156,
          distribution: {
            5: 78,
            4: 45,
            3: 23,
            2: 8,
            1: 2
          }
        },
        coursePerformance: {
          totalViews: 1250,
          enrollmentRate: 68,
          completionRate: 85
        }
      });
    } catch (err) {
      console.error('Error fetching instructor data:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setActionInProgress(true);
    try {
      await updateInstructorStatus(id, newStatus);
      setInstructor(prev => ({ ...prev, status: newStatus }));
      alert(t('instructor.statusUpdateSuccess', 'Instructor status updated successfully'));
    } catch (err) {
      console.error('Error updating instructor status:', err);
      alert(t('instructor.statusUpdateError', 'Error updating instructor status'));
    } finally {
      setActionInProgress(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { color: 'green', text: t('status.active', 'Active') },
      inactive: { color: 'gray', text: t('status.inactive', 'Inactive') },
      suspended: { color: 'red', text: t('status.suspended', 'Suspended') },
      on_leave: { color: 'yellow', text: t('status.onLeave', 'On Leave') }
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
      published: { color: 'green', text: t('courseStatus.published', 'Published') },
      draft: { color: 'gray', text: t('courseStatus.draft', 'Draft') },
      pending_approval: { color: 'yellow', text: t('courseStatus.pending', 'Pending') },
      rejected: { color: 'red', text: t('courseStatus.rejected', 'Rejected') }
    };

    const config = statusConfig[status] || statusConfig.draft;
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
            onClick={() => navigate('/school/instructors')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.backToInstructors', 'Back to Instructors')}
          </button>
        </div>
      </div>
    );
  }

  if (!instructor) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('instructor.notFound', 'Instructor not found')}</h2>
          <Link
            to="/school/instructors"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            {t('actions.backToInstructors', 'Back to Instructors')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="school-instructor-detail p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link
              to="/school/instructors"
              className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg"
            >
              <FaArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex items-center">
              <img
                src={instructor.avatar}
                alt={`${instructor.firstName} ${instructor.lastName}`}
                className="h-16 w-16 rounded-full mr-4"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {instructor.firstName} {instructor.lastName}
                </h1>
                <div className="flex items-center mt-2 space-x-4">
                  {getStatusBadge(instructor.status)}
                  <span className="text-sm text-gray-600">
                    {t('instructor.department', 'Department')}: {instructor.department}
                  </span>
                  <div className="flex items-center">
                    <FaStar className="h-4 w-4 text-yellow-500 mr-1" />
                    <span className="text-sm text-gray-600">{instructor.rating}/5</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={instructor.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={actionInProgress}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="active">{t('status.active', 'Active')}</option>
              <option value="inactive">{t('status.inactive', 'Inactive')}</option>
              <option value="suspended">{t('status.suspended', 'Suspended')}</option>
              <option value="on_leave">{t('status.onLeave', 'On Leave')}</option>
            </select>
            <Link
              to={`/school/instructors/${id}/edit`}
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
          <p className="text-lg font-semibold text-gray-900">{instructor.totalCourses}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <FaUsers className="h-6 w-6 text-green-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">{t('stats.totalStudents', 'Total Students')}</p>
          <p className="text-lg font-semibold text-gray-900">{instructor.totalStudents}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <FaStar className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">{t('stats.rating', 'Rating')}</p>
          <p className="text-lg font-semibold text-gray-900">{instructor.rating}/5</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 text-center">
          <FaDollarSign className="h-6 w-6 text-purple-600 mx-auto mb-2" />
          <p className="text-sm text-gray-600">{t('stats.earnings', 'Total Earnings')}</p>
          <p className="text-lg font-semibold text-gray-900">${instructor.totalEarnings}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: t('tabs.overview', 'Overview') },
              { id: 'courses', label: t('tabs.courses', 'Courses') },
              { id: 'performance', label: t('tabs.performance', 'Performance') },
              { id: 'qualifications', label: t('tabs.qualifications', 'Qualifications') }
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
                  {t('instructor.personalInfo', 'Personal Information')}
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <FaEnvelope className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-gray-700">{instructor.email}</span>
                  </div>
                  <div className="flex items-center">
                    <FaPhone className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-gray-700">{instructor.phone}</span>
                  </div>
                  <div className="flex items-center">
                    <FaCalendarAlt className="h-4 w-4 text-gray-400 mr-3" />
                    <span className="text-gray-700">
                      {t('instructor.dateOfBirth', 'Date of Birth')}: {new Date(instructor.dateOfBirth).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-start">
                    <FaMapMarkerAlt className="h-4 w-4 text-gray-400 mr-3 mt-1" />
                    <div className="text-gray-700">
                      <p>{instructor.address.street}</p>
                      <p>{instructor.address.city}, {instructor.address.state} {instructor.address.zipCode}</p>
                      <p>{instructor.address.country}</p>
                    </div>
                  </div>
                </div>

                <h4 className="text-md font-semibold text-gray-900 mt-6 mb-3">
                  {t('instructor.bio', 'Biography')}
                </h4>
                <p className="text-gray-700">{instructor.bio}</p>
              </div>

              {/* Professional Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('instructor.professionalInfo', 'Professional Information')}
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('instructor.hireDate', 'Hire Date')}:</span>
                    <span className="text-gray-900">{new Date(instructor.hireDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('instructor.lastLogin', 'Last Login')}:</span>
                    <span className="text-gray-900">{new Date(instructor.lastLoginDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('instructor.department', 'Department')}:</span>
                    <span className="text-gray-900">{instructor.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('instructor.experience', 'Experience')}:</span>
                    <span className="text-gray-900">{instructor.experience}</span>
                  </div>
                </div>

                <h4 className="text-md font-semibold text-gray-900 mt-6 mb-3">
                  {t('instructor.specialization', 'Specialization')}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {instructor.specialization.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t('instructor.courses', 'Courses')}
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
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">{t('course.enrolled', 'Enrolled')}</p>
                          <p className="font-medium">{course.enrolledStudents}/{course.maxStudents}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">{t('course.rating', 'Rating')}</p>
                          <div className="flex items-center">
                            <FaStar className="h-3 w-3 text-yellow-500 mr-1" />
                            <span className="font-medium">{course.rating || 'N/A'}</span>
                            {course.totalRatings > 0 && (
                              <span className="text-gray-500 ml-1">({course.totalRatings})</span>
                            )}
                          </div>
                        </div>
                        <div>
                          <p className="text-gray-600">{t('course.price', 'Price')}</p>
                          <p className="font-medium">${course.price}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">{t('course.created', 'Created')}</p>
                          <p className="font-medium">{new Date(course.createdDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                          {t('course.lastUpdated', 'Last updated')}: {new Date(course.lastUpdated).toLocaleDateString()}
                        </span>
                        <Link
                          to={`/school/courses/${course.id}`}
                          className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                        >
                          <FaEye className="mr-1" />
                          {t('actions.view', 'View')}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {t('instructor.performance', 'Performance Metrics')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Monthly Earnings */}
              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">{t('performance.monthlyEarnings', 'Monthly Earnings')}</h4>
                <p className="text-2xl font-bold text-green-600">${stats.monthlyEarnings?.current}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {stats.monthlyEarnings?.growth > 0 ? '+' : ''}{stats.monthlyEarnings?.growth}% from last month
                </p>
              </div>

              {/* Student Satisfaction */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">{t('performance.satisfaction', 'Student Satisfaction')}</h4>
                <div className="flex items-center">
                  <FaStar className="h-5 w-5 text-yellow-500 mr-2" />
                  <span className="text-2xl font-bold text-blue-600">{stats.studentSatisfaction?.rating}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Based on {stats.studentSatisfaction?.totalReviews} reviews
                </p>
              </div>

              {/* Course Performance */}
              <div className="bg-purple-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">{t('performance.coursePerformance', 'Course Performance')}</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">{t('performance.enrollmentRate', 'Enrollment Rate')}:</span>
                    <span className="text-sm font-medium">{stats.coursePerformance?.enrollmentRate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">{t('performance.completionRate', 'Completion Rate')}:</span>
                    <span className="text-sm font-medium">{stats.coursePerformance?.completionRate}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'qualifications' && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Education */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('instructor.education', 'Education')}
                </h3>
                <div className="space-y-4">
                  {instructor.education.map((edu, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900">{edu.degree}</h4>
                      <p className="text-gray-600">{edu.institution}</p>
                      <p className="text-sm text-gray-500">{edu.year}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('instructor.certifications', 'Certifications')}
                </h3>
                <div className="space-y-4">
                  {instructor.certifications.map((cert, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start">
                        <FaAward className="h-5 w-5 text-yellow-600 mr-3 mt-1" />
                        <div>
                          <h4 className="font-medium text-gray-900">{cert.name}</h4>
                          <p className="text-gray-600">{cert.issuer}</p>
                          <p className="text-sm text-gray-500">{cert.year}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SchoolInstructorDetail;