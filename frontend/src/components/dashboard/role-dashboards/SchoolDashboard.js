import React, { useState, useEffect, useCallback, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { FaChalkboardTeacher, FaUserGraduate, FaBook, FaMoneyBillWave, FaCalendarAlt, FaSpinner } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getSchoolStats, getRecentActivity, getTeachers, inviteTeachers } from '../../../services/schoolService';

const SchoolDashboard = memo(() => {
  const { t } = useTranslation('courses');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // School stats state
  const [schoolStats, setSchoolStats] = useState({
    totalTeachers: 0,
    totalStudents: 0,
    totalCourses: 0,
    monthlyRevenue: 0,
    activeEnrollments: 0,
    completionRate: 0
  });

  // Teachers state
  const [teachers, setTeachers] = useState([]);

  // Recent enrollments state
  const [recentEnrollments, setRecentEnrollments] = useState([]);

  // Upcoming events state
  const [upcomingEvents, setUpcomingEvents] = useState([]);

  // Teacher invitation state
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
      try {
        setLoading(true);
        setError(null);

        const [dashboardData, analyticsData] = await Promise.all([
          getSchoolStats(),
          getRecentActivity()
        ]);
        
        // Map backend data structure to frontend expectations
        const mappedStats = {
          totalTeachers: dashboardData.overview?.teacherCount || 0,
          totalStudents: dashboardData.overview?.studentCount || 0,
          totalCourses: dashboardData.overview?.courseCount || 0,
          monthlyRevenue: dashboardData.subscriptionUsage?.revenue || 0,
          activeEnrollments: dashboardData.overview?.studentCount || 0,
          completionRate: 85 // Calculate from course completion data when available
        };
        
        setSchoolStats(mappedStats);
        
        // Map teachers from dashboard data with proper structure
        const mappedTeachers = (dashboardData.recentActivity?.teachers || []).map(teacher => ({
          id: teacher._id,
          name: `${teacher.firstName || ''} ${teacher.lastName || ''}`.trim(),
          email: teacher.email,
          avatar: teacher.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.firstName + ' ' + teacher.lastName)}&background=random`,
          department: 'General', // Default department
          courses: 0, // Will be populated from course data
          students: 0, // Will be populated from enrollment data
          rating: 4.5, // Default rating
          status: 'active',
          joinedDate: teacher.createdAt
        }));
        
        setTeachers(mappedTeachers);
        
        // Map recent courses to enrollments format for display
        const mappedEnrollments = (dashboardData.recentActivity?.courses || []).map(course => ({
          id: course._id,
          student: course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : 'System',
          course: course.title || 'Untitled Course',
          date: new Date(course.createdAt).toLocaleDateString(),
          status: course.isPublished ? 'published' : 'draft',
          enrollmentCount: course.enrollmentCount || 0
        }));
        
        setRecentEnrollments(mappedEnrollments);
        
        // Generate upcoming events based on school activity
        const upcomingEventsData = [
          {
            id: 1,
            title: 'Monthly Teacher Review',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString(),
            attendees: mappedStats.totalTeachers
          },
          {
            id: 2,
            title: 'Course Performance Analysis',
            date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
            attendees: Math.min(mappedStats.totalTeachers, 10)
          }
        ];
        
        // Add pending invitations event if any
        if (dashboardData.overview?.pendingInvitations > 0) {
          upcomingEventsData.unshift({
            id: 0,
            title: `${dashboardData.overview.pendingInvitations} Pending Teacher Invitation(s)`,
            date: 'Requires Action',
            attendees: dashboardData.overview.pendingInvitations,
            type: 'pending'
          });
        }
        
        setUpcomingEvents(upcomingEventsData);

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(t('school.errorLoadingData', 'Failed to load dashboard data. Please try refreshing the page.'));
        
        // Provide minimal fallback data to prevent UI breaking
        setSchoolStats({
          totalTeachers: 0,
          totalStudents: 0,
          totalCourses: 0,
          monthlyRevenue: 0,
          activeEnrollments: 0,
          completionRate: 0
        });
        setTeachers([]);
        setRecentEnrollments([]);
        setUpcomingEvents([]);
      } finally {
        setLoading(false);
      }
    }, [t]);

  // Handle teacher invitation
  const handleInviteTeacher = async (email) => {
    if (!email || !email.trim()) {
      alert(t('school.pleaseEnterEmail', 'Please enter a valid email address'));
      return;
    }

    setInviteLoading(true);
    try {
      await inviteTeachers({
        emails: [email.trim()],
        customMessage: t('school.defaultInviteMessage', 'You have been invited to join our school as a teacher.')
      });
      
      alert(t('school.invitationSent', 'Teacher invitation sent successfully!'));
      setInviteEmail('');
      setInviteModalOpen(false);
      
      // Refresh dashboard data to show updated pending invitations
      fetchDashboardData();
    } catch (error) {
      console.error('Error inviting teacher:', error);
      alert(t('school.invitationError', 'Failed to send invitation. Please try again.'));
    } finally {
      setInviteLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Loading state
  if (loading) {
    return (
      <div className="school-dashboard">
        <div className="dashboard-header">
          <h1 className="dashboard-title">{t('school.schoolDashboard', 'School Dashboard')}</h1>
          <p className="dashboard-subtitle">{t('school.schoolOverview', 'School Overview')}</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <FaSpinner className="fa-spin" style={{ fontSize: '2rem', color: '#0ea5e9' }} />
          <span style={{ marginLeft: '10px', fontSize: '1.1rem' }}>{t('common.loading', 'Loading...')}</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="school-dashboard">
        <div className="dashboard-header">
          <h1 className="dashboard-title">{t('school.schoolDashboard', 'School Dashboard')}</h1>
          <p className="dashboard-subtitle">{t('school.schoolOverview', 'School Overview')}</p>
        </div>
        <div style={{ 
          padding: '40px 20px', 
          textAlign: 'center', 
          backgroundColor: '#fef2f2', 
          border: '1px solid #fecaca', 
          borderRadius: '8px', 
          margin: '20px 0' 
        }}>
          <div style={{ color: '#dc2626', fontSize: '1.1rem', marginBottom: '16px' }}>
            ⚠️ {error}
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button 
              onClick={fetchDashboardData}
              disabled={loading}
              style={{ 
                padding: '10px 20px', 
                backgroundColor: '#0ea5e9', 
                color: 'white', 
                border: 'none', 
                borderRadius: '6px', 
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px'
              }}
            >
              {loading && <FaSpinner className="fa-spin" />}
              {loading ? t('common.loading', 'Loading...') : t('common.retry', 'Retry')}
            </button>
            <button 
              onClick={() => window.location.reload()}
              style={{ 
                padding: '10px 20px', 
                backgroundColor: '#6b7280', 
                color: 'white', 
                border: 'none', 
                borderRadius: '6px', 
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {t('common.refresh', 'Refresh Page')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="school-dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">{t('school.schoolDashboard', 'School Dashboard')}</h1>
        <p className="dashboard-subtitle">{t('school.schoolOverview', 'School Overview')}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon teachers">
            <FaChalkboardTeacher />
          </div>
          <h3 className="stat-value">{schoolStats.totalTeachers}</h3>
          <p className="stat-label">{t('school.activeTeachers', 'Active Teachers')}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon students">
            <FaUserGraduate />
          </div>
          <h3 className="stat-value">{schoolStats.totalStudents}</h3>
          <p className="stat-label">{t('school.totalStudents', 'Total Students')}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon courses">
            <FaBook />
          </div>
          <h3 className="stat-value">{schoolStats.totalCourses}</h3>
          <p className="stat-label">{t('school.totalCourses', 'Total Courses')}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon revenue">
            <FaMoneyBillWave />
          </div>
          <h3 className="stat-value">EGP {schoolStats.monthlyRevenue.toLocaleString()}</h3>
          <p className="stat-label">{t('school.revenueSummary', 'Revenue Summary')}</p>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">{t('school.quickActions', 'Quick Actions')}</h2>
        </div>
        <div className="cards-grid">
          <div className="action-card">
            <div className="action-icon">
              <FaChalkboardTeacher />
            </div>
            <h3 className="action-title">{t('school.inviteNewTeacher', 'Invite New Teacher')}</h3>
            <p className="action-description">{t('school.teacherManagement', 'Teacher Management')}</p>
            <button 
              onClick={() => setInviteModalOpen(true)} 
              className="action-button"
              style={{ background: 'none', border: 'none', padding: '8px 16px', borderRadius: '6px', backgroundColor: '#0ea5e9', color: 'white', cursor: 'pointer' }}
            >
              {t('common.start', 'Start')}
            </button>
          </div>
          <div className="action-card">
            <div className="action-icon">
              <FaBook />
            </div>
            <h3 className="action-title">{t('school.createNewCourse', 'Create New Course')}</h3>
            <p className="action-description">{t('school.courseManagement', 'Course Management')}</p>
            <Link to="/school/courses/create" className="action-button">
              {t('common.start', 'Start')}
            </Link>
          </div>
          <div className="action-card">
            <div className="action-icon">
              <FaUserGraduate />
            </div>
            <h3 className="action-title">{t('school.enrollNewStudent', 'Enroll New Student')}</h3>
            <p className="action-description">{t('school.studentManagement', 'Student Management')}</p>
            <Link to="/school/students/enroll" className="action-button">
              {t('common.start', 'Start')}
            </Link>
          </div>
          <div className="action-card">
            <div className="action-icon">
              <FaCalendarAlt />
            </div>
            <h3 className="action-title">{t('school.scheduleEvent', 'Schedule Event')}</h3>
            <p className="action-description">{t('school.schoolCalendar', 'School Calendar')}</p>
            <Link to="/school/calendar/create" className="action-button">
              {t('common.start', 'Start')}
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">{t('school.teacherStats', 'Teacher Statistics')}</h2>
          <Link to="/school/teachers" className="view-all">
            {t('common.viewAll', 'View All')}
          </Link>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('common.name', 'Name')}</th>
                <th>{t('common.department', 'Department')}</th>
                <th>{t('common.courses', 'Courses')}</th>
                <th>{t('common.students', 'Students')}</th>
                <th>{t('common.status', 'Status')}</th>
                <th>{t('common.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {teachers.length > 0 ? teachers.map(teacher => (
                <tr key={teacher.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img 
                        src={teacher.avatar || teacher.profileImage || `https://picsum.photos/seed/teacher${teacher.id}/100`} 
                        alt={teacher.name || teacher.fullName || 'Teacher'} 
                        style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                        onError={(e) => {
                          e.target.src = `https://picsum.photos/seed/teacher${teacher.id}/100`;
                        }}
                      />
                      <span>{teacher.name || teacher.fullName || 'Unknown Teacher'}</span>
                    </div>
                  </td>
                  <td>{teacher.department || teacher.subject || 'N/A'}</td>
                  <td>{teacher.courses || teacher.courseCount || 0}</td>
                  <td>{teacher.students || teacher.studentCount || 0}</td>
                  <td>
                    <span className={`status-badge ${teacher.status || 'active'}`}>
                      {(teacher.status || 'active') === 'active' ? t('common.active', 'Active') : t('common.pending', 'Pending')}
                    </span>
                  </td>
                  <td>
                    <Link to={`/school/teachers/${teacher.id}`} className="table-action">
                      {t('common.view', 'View')}
                    </Link>
                    <Link to={`/school/teachers/${teacher.id}/edit`} className="table-action">
                      {t('common.edit', 'Edit')}
                    </Link>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                    {t('school.noTeachersFound', 'No teachers found')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">{t('school.recentEnrollments', 'Recent Enrollments')}</h2>
          <Link to="/school/students/enrollments" className="view-all">
            {t('common.viewAll', 'View All')}
          </Link>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('common.student', 'Student')}</th>
                <th>{t('common.course', 'Course')}</th>
                <th>{t('common.date', 'Date')}</th>
                <th>{t('common.status', 'Status')}</th>
                <th>{t('common.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {recentEnrollments.length > 0 ? recentEnrollments.map(enrollment => (
                <tr key={enrollment.id}>
                  <td>{enrollment.student || enrollment.studentName || enrollment.user?.name || 'Unknown Student'}</td>
                  <td>{enrollment.course || enrollment.courseName || enrollment.courseTitle || 'Unknown Course'}</td>
                  <td>{enrollment.date || enrollment.createdAt || enrollment.enrollmentDate || 'N/A'}</td>
                  <td>
                    <span className={`status-badge ${enrollment.status || 'active'}`}>
                      {(enrollment.status || 'active') === 'active' ? t('common.active', 'Active') : t('common.pending', 'Pending')}
                    </span>
                  </td>
                  <td>
                    <button className="table-action">
                      {t('common.view', 'View')}
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                    {t('school.noEnrollmentsFound', 'No recent enrollments found')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">{t('school.upcomingEvents', 'Upcoming Events')}</h2>
          <Link to="/school/calendar" className="view-all">
            {t('common.viewAll', 'View All')}
          </Link>
        </div>
        <div className="cards-grid">
          {upcomingEvents.length > 0 ? upcomingEvents.map(event => (
            <div className="action-card" key={event.id}>
              <div className="action-icon">
                <FaCalendarAlt />
              </div>
              <h3 className="action-title">{event.title || event.name || 'Upcoming Event'}</h3>
              <p className="action-description">{event.date || event.startDate || event.scheduledDate || 'TBD'}</p>
              {(event.attendees || event.attendeeCount) && (
                <p className="action-description">Attendees: {event.attendees || event.attendeeCount}</p>
              )}
              <Link to={`/school/calendar/events/${event.id}`} className="action-button">
                {t('common.details', 'Details')}
              </Link>
            </div>
          )) : (
            <div className="action-card" style={{ opacity: 0.6 }}>
              <div className="action-icon">
                <FaCalendarAlt />
              </div>
              <h3 className="action-title">{t('school.noUpcomingEvents', 'No Upcoming Events')}</h3>
              <p className="action-description">{t('school.scheduleEventPrompt', 'Schedule your first event')}</p>
              <Link to="/school/calendar/create" className="action-button">
                {t('school.scheduleEvent', 'Schedule Event')}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Teacher Invitation Modal */}
      {inviteModalOpen && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="modal-content" style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '8px',
            width: '400px',
            maxWidth: '90vw'
          }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.25rem', fontWeight: '600' }}>
              {t('school.inviteTeacher', 'Invite Teacher')}
            </h3>
            <p style={{ marginBottom: '16px', color: '#6b7280' }}>
              {t('school.inviteTeacherDescription', 'Enter the email address of the teacher you want to invite.')}
            </p>
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder={t('school.teacherEmail', 'Teacher email address')}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                marginBottom: '16px',
                fontSize: '14px'
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !inviteLoading) {
                  handleInviteTeacher(inviteEmail);
                }
              }}
            />
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setInviteModalOpen(false);
                  setInviteEmail('');
                }}
                disabled={inviteLoading}
                style={{
                  padding: '8px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  backgroundColor: 'white',
                  color: '#374151',
                  cursor: inviteLoading ? 'not-allowed' : 'pointer',
                  opacity: inviteLoading ? 0.6 : 1
                }}
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                onClick={() => handleInviteTeacher(inviteEmail)}
                disabled={inviteLoading || !inviteEmail.trim()}
                style={{
                  padding: '8px 16px',
                  border: 'none',
                  borderRadius: '6px',
                  backgroundColor: '#0ea5e9',
                  color: 'white',
                  cursor: (inviteLoading || !inviteEmail.trim()) ? 'not-allowed' : 'pointer',
                  opacity: (inviteLoading || !inviteEmail.trim()) ? 0.6 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {inviteLoading && <FaSpinner className="fa-spin" />}
                {inviteLoading ? t('school.sending', 'Sending...') : t('school.sendInvitation', 'Send Invitation')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

SchoolDashboard.displayName = 'SchoolDashboard';

export default SchoolDashboard;

