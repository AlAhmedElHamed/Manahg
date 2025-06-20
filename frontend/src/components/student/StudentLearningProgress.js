import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, ProgressBar, Badge } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faChartLine, 
  faGraduationCap, 
  faClock, 
  faCalendarAlt, 
  faFilter,
  faBook,
  faCheckCircle,
  faTrophy,
  faChartBar,
  faChartPie
} from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';
import './StudentLearningProgress.css';

// Import mock chart components
// In a real app, you would use a charting library like Chart.js, Recharts, etc.
const BarChart = () => (
  <div className="chart-placeholder bar-chart">
    <FontAwesomeIcon icon={faChartBar} size="3x" />
    <p>Course Progress Chart</p>
  </div>
);

const PieChart = () => (
  <div className="chart-placeholder pie-chart">
    <FontAwesomeIcon icon={faChartPie} size="3x" />
    <p>Learning Distribution Chart</p>
  </div>
);

/**
 * StudentLearningProgress component
 * 
 * Provides students with a visual representation of their learning progress across all courses
 * 
 * @component
 * @returns {JSX.Element} The rendered StudentLearningProgress component
 */
const StudentLearningProgress = () => {
  const { t } = useTranslation('courses');
  const [courseFilter, setCourseFilter] = useState('all');
  const [dateRange, setDateRange] = useState('30');
  const [courses, setCourses] = useState([]);
  const [progressStats, setProgressStats] = useState({
    overallProgress: 0,
    completedCourses: 0,
    totalCourses: 0,
    totalHoursLearned: 0,
    averageScore: 0,
    streakDays: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);

  // Mock data for demonstration
  useEffect(() => {
    // In a real app, this would be an API call
    const mockCourses = [
      {
        id: 1,
        title: 'Introduction to React',
        progress: 65,
        totalModules: 12,
        completedModules: 8,
        lastAccessed: '2025-06-19',
        score: 92
      },
      {
        id: 2,
        title: 'Advanced JavaScript Patterns',
        progress: 42,
        totalModules: 10,
        completedModules: 4,
        lastAccessed: '2025-06-18',
        score: 88
      },
      {
        id: 3,
        title: 'Python for Data Science',
        progress: 100,
        totalModules: 15,
        completedModules: 15,
        lastAccessed: '2025-06-15',
        score: 95
      },
      {
        id: 4,
        title: 'UI/UX Design Fundamentals',
        progress: 15,
        totalModules: 8,
        completedModules: 1,
        lastAccessed: '2025-06-20',
        score: 90
      },
      {
        id: 5,
        title: 'Digital Marketing Essentials',
        progress: 100,
        totalModules: 10,
        completedModules: 10,
        lastAccessed: '2025-05-30',
        score: 85
      }
    ];
    
    const mockActivities = [
      {
        id: 1,
        type: 'lesson_completed',
        course: 'UI/UX Design Fundamentals',
        item: 'User Research Methods',
        date: '2025-06-20',
        time: '10:30 AM'
      },
      {
        id: 2,
        type: 'quiz_completed',
        course: 'Introduction to React',
        item: 'React Hooks Quiz',
        date: '2025-06-19',
        time: '3:45 PM',
        score: 90
      },
      {
        id: 3,
        type: 'assignment_submitted',
        course: 'Advanced JavaScript Patterns',
        item: 'Factory Pattern Implementation',
        date: '2025-06-18',
        time: '5:20 PM'
      },
      {
        id: 4,
        type: 'course_completed',
        course: 'Python for Data Science',
        date: '2025-06-15',
        time: '11:15 AM',
        certificate: true
      },
      {
        id: 5,
        type: 'lesson_completed',
        course: 'Introduction to React',
        item: 'Context API',
        date: '2025-06-17',
        time: '2:10 PM'
      }
    ];
    
    setCourses(mockCourses);
    setRecentActivities(mockActivities);
    
    // Calculate overall progress stats
    const totalCourses = mockCourses.length;
    const completedCourses = mockCourses.filter(course => course.progress === 100).length;
    const overallProgress = Math.round(
      mockCourses.reduce((sum, course) => sum + course.progress, 0) / totalCourses
    );
    const averageScore = Math.round(
      mockCourses.reduce((sum, course) => sum + course.score, 0) / totalCourses
    );
    
    setProgressStats({
      overallProgress,
      completedCourses,
      totalCourses,
      totalHoursLearned: 42,
      averageScore,
      streakDays: 7
    });
  }, []);

  const handleDateRangeChange = (e) => {
    setDateRange(e.target.value);
    // In a real app, this would trigger an API call to get updated data
  };

  const handleCourseFilterChange = (e) => {
    setCourseFilter(e.target.value);
    // In a real app, this would trigger an API call to get updated data
  };

  // Get activity icon based on activity type
  const getActivityIcon = (type) => {
    switch(type) {
      case 'lesson_completed':
        return <FontAwesomeIcon icon={faBook} className="activity-icon lesson" />;
      case 'quiz_completed':
        return <FontAwesomeIcon icon={faCheckCircle} className="activity-icon quiz" />;
      case 'assignment_submitted':
        return <FontAwesomeIcon icon={faCheckCircle} className="activity-icon assignment" />;
      case 'course_completed':
        return <FontAwesomeIcon icon={faTrophy} className="activity-icon course" />;
      default:
        return <FontAwesomeIcon icon={faBook} className="activity-icon" />;
    }
  };

  // Get activity text based on activity type
  const getActivityText = (activity) => {
    switch(activity.type) {
      case 'lesson_completed':
        return t('student.progress.completedLesson', 'Completed lesson: {{item}} in {{course}}', { 
          item: activity.item, 
          course: activity.course 
        });
      case 'quiz_completed':
        return t('student.progress.completedQuiz', 'Completed quiz: {{item}} in {{course}} with score {{score}}%', { 
          item: activity.item, 
          course: activity.course,
          score: activity.score
        });
      case 'assignment_submitted':
        return t('student.progress.submittedAssignment', 'Submitted assignment: {{item}} for {{course}}', { 
          item: activity.item, 
          course: activity.course 
        });
      case 'course_completed':
        return t('student.progress.completedCourse', 'Completed course: {{course}}', { 
          course: activity.course 
        });
      default:
        return '';
    }
  };

  return (
    <Container fluid className="student-learning-progress">
      <Row className="mb-4">
        <Col>
          <h2>{t('student.progress.title', 'Learning Progress')}</h2>
          <p className="text-muted">{t('student.progress.subtitle', 'Track your learning journey and achievements')}</p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={8}>
          <Form.Select value={dateRange} onChange={handleDateRangeChange} className="mb-3 mb-md-0">
            <option value="7">{t('student.progress.last7Days', 'Last 7 Days')}</option>
            <option value="30">{t('student.progress.last30Days', 'Last 30 Days')}</option>
            <option value="90">{t('student.progress.last90Days', 'Last 90 Days')}</option>
            <option value="365">{t('student.progress.lastYear', 'Last Year')}</option>
            <option value="all">{t('student.progress.allTime', 'All Time')}</option>
          </Form.Select>
        </Col>
        <Col md={4}>
          <Form.Select value={courseFilter} onChange={handleCourseFilterChange}>
            <option value="all">{t('student.progress.allCourses', 'All Courses')}</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-header">
                <h5>{t('student.progress.overallProgress', 'Overall Progress')}</h5>
                <div className="stats-icon">
                  <FontAwesomeIcon icon={faChartLine} />
                </div>
              </div>
              <div className="progress-container">
                <div className="progress-percentage">{progressStats.overallProgress}%</div>
                <ProgressBar 
                  now={progressStats.overallProgress} 
                  variant={progressStats.overallProgress >= 75 ? "success" : "primary"}
                />
              </div>
              <div className="stats-footer">
                <span>{progressStats.completedCourses}/{progressStats.totalCourses} {t('student.progress.coursesCompleted', 'courses completed')}</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-header">
                <h5>{t('student.progress.learningTime', 'Learning Time')}</h5>
                <div className="stats-icon time">
                  <FontAwesomeIcon icon={faClock} />
                </div>
              </div>
              <div className="stats-value">{progressStats.totalHoursLearned}</div>
              <div className="stats-label">{t('student.progress.hoursLearned', 'hours learned')}</div>
              <div className="stats-footer">
                <span>{t('student.progress.streakDays', '{{days}} day streak', { days: progressStats.streakDays })}</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stats-card">
            <Card.Body>
              <div className="stats-header">
                <h5>{t('student.progress.averageScore', 'Average Score')}</h5>
                <div className="stats-icon score">
                  <FontAwesomeIcon icon={faGraduationCap} />
                </div>
              </div>
              <div className="stats-value">{progressStats.averageScore}%</div>
              <div className="stats-label">{t('student.progress.acrossAllCourses', 'across all courses')}</div>
              <div className="stats-footer">
                <span>{t('student.progress.goodProgress', 'Good progress!')}</span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={8}>
          <Card className="shadow mb-4">
            <Card.Header>
              <h5>{t('student.progress.courseProgress', 'Course Progress')}</h5>
            </Card.Header>
            <Card.Body>
              <BarChart />
              <div className="course-progress-list">
                {courses.map(course => (
                  <div key={course.id} className="course-progress-item">
                    <div className="course-info">
                      <h6>{course.title}</h6>
                      <div className="course-meta">
                        <span>{course.completedModules}/{course.totalModules} {t('student.progress.modulesCompleted', 'modules completed')}</span>
                        <span className="last-accessed">
                          <FontAwesomeIcon icon={faCalendarAlt} className="me-1" />
                          {t('student.progress.lastAccessed', 'Last accessed')}: {course.lastAccessed}
                        </span>
                      </div>
                    </div>
                    <div className="course-progress-bar">
                      <ProgressBar 
                        now={course.progress} 
                        label={`${course.progress}%`}
                        variant={course.progress === 100 ? "success" : "primary"}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow mb-4">
            <Card.Header>
              <h5>{t('student.progress.learningDistribution', 'Learning Distribution')}</h5>
            </Card.Header>
            <Card.Body>
              <PieChart />
            </Card.Body>
          </Card>
          <Card className="shadow">
            <Card.Header>
              <h5>{t('student.progress.recentActivity', 'Recent Activity')}</h5>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="activity-timeline">
                {recentActivities.map(activity => (
                  <div key={activity.id} className="activity-item">
                    <div className="activity-icon-container">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="activity-content">
                      <p className="activity-text">{getActivityText(activity)}</p>
                      <p className="activity-time">
                        {activity.date} • {activity.time}
                      </p>
                      {activity.certificate && (
                        <Button variant="outline-success" size="sm" className="certificate-btn">
                          <FontAwesomeIcon icon={faTrophy} className="me-1" />
                          {t('student.progress.viewCertificate', 'View Certificate')}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default StudentLearningProgress;
