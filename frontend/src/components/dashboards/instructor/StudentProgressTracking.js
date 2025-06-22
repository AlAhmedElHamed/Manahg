import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './StudentProgressTracking.css';
 


const StudentProgressTracking = ({ instructorId }) => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  
const { t } = useTranslation('courses');
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // This would be replaced with actual API calls
      const mockStudents = generateMockStudents();
      const mockCourses = generateMockCourses();
      const mockStats = generateMockStats();
      
      setStudents(mockStudents);
      setCourses(mockCourses);
      setStats(mockStats);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchData();
  }, [instructorId, fetchData]);
  
  const generateMockStudents = () => {
    const studentNames = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Davis', 'Chris Wilson', 'Emily Brown', 'David Miller', 'Lisa Garcia', 'Tom Anderson', 'Maria Rodriguez', 'James Taylor', 'Jennifer Martinez', 'Robert Lee', 'Michelle White', 'Kevin Harris', 'Amelia Thompson'];
    const courses = ['React Fundamentals', 'JavaScript Advanced', 'Node.js Basics', 'Python for Beginners', 'Data Science Intro', 'Machine Learning', 'Web Development', 'Mobile App Development', 'Database Design', 'UI/UX Design', 'DevOps Essentials', 'Cybersecurity Basics', 'Cloud Computing', 'Blockchain Development', 'Web Design Principles'];
    
    return Array.from({ length: 16 }, (_, i) => {
      // Assign 1-3 courses to each student
      const numCourses = Math.floor(Math.random() * 3) + 1;
      const studentCourses = [];
      const usedCourseIndices = new Set();
      
      for (let j = 0; j < numCourses; j++) {
        let courseIndex;
        do {
          courseIndex = Math.floor(Math.random() * courses.length);
        } while (usedCourseIndices.has(courseIndex));
        
        usedCourseIndices.add(courseIndex);
        const courseName = courses[courseIndex];
        
        // Generate random progress data
        const progress = Math.floor(Math.random() * 101);
        const lessonsCompleted = Math.floor(Math.random() * 20) + 1;
        const totalLessons = 20;
        const quizzesCompleted = Math.floor(Math.random() * 10) + 1;
        const totalQuizzes = 10;
        const avgScore = Math.floor(Math.random() * 41) + 60; // 60-100
        const lastActivity = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 3600 * 1000);
        
        studentCourses.push({
          id: `course-${courseIndex}`,
          name: courseName,
          progress,
          lessonsCompleted,
          totalLessons,
          quizzesCompleted,
          totalQuizzes,
          avgScore,
          lastActivity
        });
      }
      
      // Calculate overall progress across all courses
      const overallProgress = Math.floor(
        studentCourses.reduce((sum, course) => sum + course.progress, 0) / studentCourses.length
      );
      
      // Determine engagement level based on progress and activity
      let engagementLevel;
      if (overallProgress > 75) {
        engagementLevel = 'high';
      } else if (overallProgress > 40) {
        engagementLevel = 'medium';
      } else {
        engagementLevel = 'low';
      }
      
      // Determine if at risk based on progress and activity
      const atRisk = overallProgress < 30 || (
        studentCourses.some(course => {
          const daysSinceLastActivity = Math.floor((Date.now() - course.lastActivity) / (24 * 3600 * 1000));
          return daysSinceLastActivity > 14;
        })
      );
      
      return {
        id: `student-${i + 1}`,
        name: studentNames[i],
        email: studentNames[i].toLowerCase().replace(' ', '.') + '@example.com',
        avatar: `/assets/images/avatars/student${i + 1}.jpg`,
        courses: studentCourses,
        overallProgress,
        engagementLevel,
        atRisk,
        enrollmentDate: new Date(Date.now() - Math.floor(Math.random() * 180) * 24 * 3600 * 1000)
      };
    });
  };
  
  const generateMockCourses = () => {
    return [
      {
        id: 'course-0',
        name: 'React Fundamentals',
        enrolledStudents: 12,
        averageProgress: 68,
        completionRate: 42,
        averageScore: 78
      },
      {
        id: 'course-1',
        name: 'Advanced JavaScript',
        enrolledStudents: 8,
        averageProgress: 55,
        completionRate: 30,
        averageScore: 72
      },
      {
        id: 'course-2',
        name: 'Node.js Microservices',
        enrolledStudents: 6,
        averageProgress: 42,
        completionRate: 25,
        averageScore: 68
      },
      {
        id: 'course-3',
        name: 'Full Stack Development',
        enrolledStudents: 10,
        averageProgress: 60,
        completionRate: 35,
        averageScore: 75
      },
      {
        id: 'course-4',
        name: 'Web Design Principles',
        enrolledStudents: 14,
        averageProgress: 72,
        completionRate: 50,
        averageScore: 82
      }
    ];
  };
  
  const generateMockStats = () => {
    return {
      totalStudents: 16,
      activeStudents: 12,
      inactiveStudents: 4,
      atRiskStudents: 3,
      averageProgress: 62,
      averageEngagement: 'medium',
      completionRate: 38,
      averageScore: 76,
      progressDistribution: {
        '0-25': 2,
        '26-50': 5,
        '51-75': 6,
        '76-100': 3
      },
      engagementDistribution: {
        high: 5,
        medium: 8,
        low: 3
      },
      courseCompletionRates: [
        { course: 'React Fundamentals', rate: 42 },
        { course: 'Advanced JavaScript', rate: 30 },
        { course: 'Node.js Microservices', rate: 25 },
        { course: 'Full Stack Development', rate: 35 },
        { course: 'Web Design Principles', rate: 50 }
      ],
      weeklyActivity: [
        { week: '1', active: 10 },
        { week: '2', active: 12 },
        { week: '3', active: 9 },
        { week: '4', active: 11 },
        { week: '5', active: 14 },
        { week: '6', active: 12 }
      ]
    };
  };
  
  // Filter and search functions
  const getFilteredStudents = () => {
    let filtered = [...students];
    
    // Filter by course
    if (selectedCourse !== 'all') {
      filtered = filtered.filter(student => 
        student.courses.some(course => course.id === selectedCourse)
      );
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(student => 
        student.name.toLowerCase().includes(query) || 
        student.email.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  };
  
  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    setActiveTab('details');
  };
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab !== 'details') {
      setSelectedStudent(null);
    }
  };
  
  const formatDate = (date) => {
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const getProgressColor = (progress) => {
    if (progress >= 75) return 'excellent';
    if (progress >= 50) return 'good';
    if (progress >= 25) return 'average';
    return 'poor';
  };
  
  const getEngagementIcon = (level) => {
    switch (level) {
      case 'high':
        return 'fas fa-fire';
      case 'medium':
        return 'fas fa-dot-circle';
      case 'low':
        return 'fas fa-battery-quarter';
      default:
        return 'fas fa-question-circle';
    }
  };
  
  // Render functions for different sections
  const renderOverviewTab = () => {
    if (!stats) return null;
    
    return (
      <div className="overview-container">
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-users"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalStudents}</div>
              <div className="stat-label">{t('instructor.progress.totalStudents')}</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-user-check"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.activeStudents}</div>
              <div className="stat-label">{t('instructor.progress.activeStudents')}</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon warning">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.atRiskStudents}</div>
              <div className="stat-label">{t('instructor.progress.atRiskStudents')}</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.averageProgress}%</div>
              <div className="stat-label">{t('instructor.progress.avgProgress')}</div>
            </div>
          </div>
        </div>
        
        <div className="charts-grid">
          <div className="chart-card">
            <h3>{t('instructor.progress.progressDistribution')}</h3>
            <div className="progress-distribution">
              {Object.entries(stats.progressDistribution).map(([range, count]) => (
                <div key={range} className="distribution-item">
                  <div className="range-label">{range}%</div>
                  <div className="range-bar-container">
                    <div 
                      className={`range-bar progress-${getProgressColor(parseInt(range.split('-')[0]))}`}
                      style={{ width: `${(count / stats.totalStudents) * 100}%` }}
                    ></div>
                  </div>
                  <div className="range-count">{count}</div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="chart-card">
            <h3>{t('instructor.progress.courseCompletionRates')}</h3>
            <div className="course-completion-rates">
              {stats.courseCompletionRates.map((item, index) => (
                <div key={index} className="course-completion-item">
                  <div className="course-name">{item.course}</div>
                  <div className="completion-bar-container">
                    <div 
                      className={`completion-bar progress-${getProgressColor(item.rate)}`}
                      style={{ width: `${item.rate}%` }}
                    >
                      {item.rate}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="chart-card">
            <h3>{t('instructor.progress.engagementDistribution')}</h3>
            <div className="engagement-distribution">
              {Object.entries(stats.engagementDistribution).map(([level, count]) => (
                <div key={level} className="engagement-item">
                  <div className="engagement-icon">
                    <i className={getEngagementIcon(level)}></i>
                  </div>
                  <div className="engagement-label">
                    {t(`instructor.progress.engagement.${level}`)}
                  </div>
                  <div className="engagement-count">{count}</div>
                  <div className="engagement-percentage">
                    {Math.round((count / stats.totalStudents) * 100)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="chart-card">
            <h3>{t('instructor.progress.weeklyActivity')}</h3>
            <div className="weekly-activity-chart">
              {stats.weeklyActivity.map((item, index) => (
                <div key={index} className="activity-bar-container">
                  <div className="week-label">Week {item.week}</div>
                  <div 
                    className="activity-bar"
                    style={{ height: `${(item.active / stats.totalStudents) * 100}%` }}
                  >
                    {item.active}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="action-recommendations">
          <h3>{t('instructor.progress.recommendations')}</h3>
          <div className="recommendations-list">
            <div className="recommendation-item">
              <div className="recommendation-icon warning">
                <i className="fas fa-exclamation-circle"></i>
              </div>
              <div className="recommendation-content">
                <h4>{t('instructor.progress.atRiskRecommendation')}</h4>
                <p>{t('instructor.progress.atRiskRecommendationDesc')}</p>
                <button className="action-btn">
                  {t('instructor.progress.contactStudents')}
                </button>
              </div>
            </div>
            
            <div className="recommendation-item">
              <div className="recommendation-icon">
                <i className="fas fa-lightbulb"></i>
              </div>
              <div className="recommendation-content">
                <h4>{t('instructor.progress.contentRecommendation')}</h4>
                <p>{t('instructor.progress.contentRecommendationDesc')}</p>
                <button className="action-btn">
                  {t('instructor.progress.reviewContent')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  const renderStudentsList = () => {
    const filteredStudents = getFilteredStudents();
    
    return (
      <div className="students-list-container">
        <div className="list-header">
          <div className="search-container">
            <input 
              type="text" 
              placeholder={t('instructor.progress.searchStudents')} 
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="search-btn">
              <i className="fas fa-search"></i>
            </button>
          </div>
          
          <div className="filter-container">
            <select 
              className="filter-select"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="all">{t('instructor.progress.allCourses')}</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="students-table">
          <div className="table-header">
            <div className="header-cell student-col">{t('instructor.progress.student')}</div>
            <div className="header-cell progress-col">{t('instructor.progress.progress')}</div>
            <div className="header-cell engagement-col">{t('instructor.progress.engagement')}</div>
            <div className="header-cell courses-col">{t('instructor.progress.courses')}</div>
            <div className="header-cell actions-col">{t('instructor.progress.actions')}</div>
          </div>
          
          <div className="table-body">
            {filteredStudents.length === 0 ? (
              <div className="empty-list-message">
                {searchQuery.trim() 
                  ? t('instructor.progress.noSearchResults') 
                  : selectedCourse !== 'all'
                    ? t('instructor.progress.noCourseStudents')
                    : t('instructor.progress.noStudents')}
              </div>
            ) : (
              filteredStudents.map(student => (
                <div 
                  key={student.id} 
                  className={`table-row ${student.atRisk ? 'at-risk' : ''}`}
                  onClick={() => handleStudentSelect(student)}
                >
                  <div className="table-cell student-col">
                    <div className="student-info">
                      <div className="student-avatar">
                        <img src={student.avatar} alt={student.name} />
                        {student.atRisk && (
                          <div className="risk-indicator" title={t('instructor.progress.atRisk')}>
                            <i className="fas fa-exclamation-triangle"></i>
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="student-name">{student.name}</div>
                        <div className="student-email">{student.email}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="table-cell progress-col">
                    <div className="progress-indicator">
                      <div className="progress-bar-container">
                        <div 
                          className={`progress-bar progress-${getProgressColor(student.overallProgress)}`}
                          style={{ width: `${student.overallProgress}%` }}
                        ></div>
                      </div>
                      <div className="progress-value">{student.overallProgress}%</div>
                    </div>
                  </div>
                  
                  <div className="table-cell engagement-col">
                    <div className={`engagement-badge ${student.engagementLevel}`}>
                      <i className={getEngagementIcon(student.engagementLevel)}></i>
                      <span>{t(`instructor.progress.engagement.${student.engagementLevel}`)}</span>
                    </div>
                  </div>
                  
                  <div className="table-cell courses-col">
                    <div className="courses-list">
                      {student.courses.map(course => (
                        <div key={course.id} className="course-tag">
                          {course.name}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="table-cell actions-col">
                    <button className="action-icon-btn" title={t('instructor.progress.viewDetails')}>
                      <i className="fas fa-eye"></i>
                    </button>
                    <button className="action-icon-btn" title={t('instructor.progress.sendMessage')}>
                      <i className="fas fa-envelope"></i>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };
  
  const renderStudentDetails = () => {
    if (!selectedStudent) {
      return (
        <div className="empty-state">
          <div className="empty-icon">👨‍🎓</div>
          <h3>{t('instructor.progress.selectStudent')}</h3>
          <p>{t('instructor.progress.selectStudentDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="student-details">
        <div className="details-header">
          <button 
            className="back-btn"
            onClick={() => handleTabChange('students')}
          >
            <i className="fas fa-arrow-left"></i>
            {t('instructor.progress.backToList')}
          </button>
          
          <div className="header-actions">
            <button className="action-btn">
              <i className="fas fa-envelope"></i>
              {t('instructor.progress.contactStudent')}
            </button>
            <button className="action-btn">
              <i className="fas fa-file-export"></i>
              {t('instructor.progress.exportData')}
            </button>
          </div>
        </div>
        
        <div className="student-profile">
          <div className="profile-header">
            <div className="profile-avatar">
              <img src={selectedStudent.avatar} alt={selectedStudent.name} />
              {selectedStudent.atRisk && (
                <div className="risk-indicator large" title={t('instructor.progress.atRisk')}>
                  <i className="fas fa-exclamation-triangle"></i>
                </div>
              )}
            </div>
            <div className="profile-info">
              <h2 className="profile-name">{selectedStudent.name}</h2>
              <div className="profile-email">{selectedStudent.email}</div>
              <div className="profile-meta">
                <div className="meta-item">
                  <i className="fas fa-calendar-alt"></i>
                  <span>{t('instructor.progress.enrolled')}: {formatDate(selectedStudent.enrollmentDate)}</span>
                </div>
                <div className="meta-item">
                  <i className="fas fa-book"></i>
                  <span>{t('instructor.progress.coursesEnrolled')}: {selectedStudent.courses.length}</span>
                </div>
              </div>
            </div>
            <div className="profile-stats">
              <div className="profile-stat">
                <div className="stat-label">{t('instructor.progress.overallProgress')}</div>
                <div className={`stat-value progress-${getProgressColor(selectedStudent.overallProgress)}`}>
                  {selectedStudent.overallProgress}%
                </div>
              </div>
              <div className="profile-stat">
                <div className="stat-label">{t('instructor.progress.engagement')}</div>
                <div className={`stat-value engagement-${selectedStudent.engagementLevel}`}>
                  <i className={getEngagementIcon(selectedStudent.engagementLevel)}></i>
                  <span>{t(`instructor.progress.engagement.${selectedStudent.engagementLevel}`)}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="courses-progress">
            <h3>{t('instructor.progress.coursesProgress')}</h3>
            {selectedStudent.courses.map(course => (
              <div key={course.id} className="course-progress-item">
                <div className="course-header">
                  <h4 className="course-name">{course.name}</h4>
                  <div className="course-meta">
                    <div className="meta-item">
                      <i className="fas fa-clock"></i>
                      <span>{t('instructor.progress.lastActivity')}: {formatDate(course.lastActivity)}</span>
                    </div>
                    <div className="meta-item">
                      <i className="fas fa-graduation-cap"></i>
                      <span>{t('instructor.progress.avgScore')}: {course.avgScore}%</span>
                    </div>
                  </div>
                </div>
                
                <div className="progress-section">
                  <div className="section-label">{t('instructor.progress.courseProgress')}</div>
                  <div className="progress-bar-container large">
                    <div 
                      className={`progress-bar progress-${getProgressColor(course.progress)}`}
                      style={{ width: `${course.progress}%` }}
                    >
                      {course.progress}%
                    </div>
                  </div>
                </div>
                
                <div className="progress-details">
                  <div className="detail-item">
                    <div className="detail-label">{t('instructor.progress.lessonsCompleted')}</div>
                    <div className="detail-value">
                      {course.lessonsCompleted} / {course.totalLessons}
                    </div>
                    <div className="detail-progress">
                      <div 
                        className="detail-progress-bar"
                        style={{ width: `${(course.lessonsCompleted / course.totalLessons) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="detail-item">
                    <div className="detail-label">{t('instructor.progress.quizzesCompleted')}</div>
                    <div className="detail-value">
                      {course.quizzesCompleted} / {course.totalQuizzes}
                    </div>
                    <div className="detail-progress">
                      <div 
                        className="detail-progress-bar"
                        style={{ width: `${(course.quizzesCompleted / course.totalQuizzes) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="intervention-section">
            <h3>{t('instructor.progress.interventionStrategies')}</h3>
            <div className="strategies-list">
              {selectedStudent.atRisk && (
                <div className="strategy-item warning">
                  <div className="strategy-icon">
                    <i className="fas fa-exclamation-circle"></i>
                  </div>
                  <div className="strategy-content">
                    <h4>{t('instructor.progress.atRiskIntervention')}</h4>
                    <p>{t('instructor.progress.atRiskInterventionDesc')}</p>
                    <button className="action-btn">
                      {t('instructor.progress.sendReminderEmail')}
                    </button>
                  </div>
                </div>
              )}
              
              {selectedStudent.engagementLevel === 'low' && (
                <div className="strategy-item">
                  <div className="strategy-icon">
                    <i className="fas fa-hand-holding-heart"></i>
                  </div>
                  <div className="strategy-content">
                    <h4>{t('instructor.progress.engagementIntervention')}</h4>
                    <p>{t('instructor.progress.engagementInterventionDesc')}</p>
                    <button className="action-btn">
                      {t('instructor.progress.scheduleCheckIn')}
                    </button>
                  </div>
                </div>
              )}
              
              <div className="strategy-item">
                <div className="strategy-icon">
                  <i className="fas fa-chart-line"></i>
                </div>
                <div className="strategy-content">
                  <h4>{t('instructor.progress.progressIntervention')}</h4>
                  <p>{t('instructor.progress.progressInterventionDesc')}</p>
                  <button className="action-btn">
                    {t('instructor.progress.provideFeedback')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  const renderCoursesTab = () => {
    return (
      <div className="courses-overview">
        <div className="courses-header">
          <h3>{t('instructor.progress.coursesOverview')}</h3>
          <div className="header-actions">
            <button className="action-btn">
              <i className="fas fa-file-export"></i>
              {t('instructor.progress.exportData')}
            </button>
          </div>
        </div>
        
        <div className="courses-table">
          <div className="table-header">
            <div className="header-cell course-col">{t('instructor.progress.course')}</div>
            <div className="header-cell students-col">{t('instructor.progress.students')}</div>
            <div className="header-cell progress-col">{t('instructor.progress.avgProgress')}</div>
            <div className="header-cell completion-col">{t('instructor.progress.completionRate')}</div>
            <div className="header-cell score-col">{t('instructor.progress.avgScore')}</div>
            <div className="header-cell actions-col">{t('instructor.progress.actions')}</div>
          </div>
          
          <div className="table-body">
            {courses.map(course => (
              <div key={course.id} className="table-row">
                <div className="table-cell course-col">
                  <div className="course-name">{course.name}</div>
                </div>
                
                <div className="table-cell students-col">
                  <div className="students-count">{course.enrolledStudents}</div>
                </div>
                
                <div className="table-cell progress-col">
                  <div className="progress-indicator">
                    <div className="progress-bar-container">
                      <div 
                        className={`progress-bar progress-${getProgressColor(course.averageProgress)}`}
                        style={{ width: `${course.averageProgress}%` }}
                      ></div>
                    </div>
                    <div className="progress-value">{course.averageProgress}%</div>
                  </div>
                </div>
                
                <div className="table-cell completion-col">
                  <div className="completion-rate">{course.completionRate}%</div>
                </div>
                
                <div className="table-cell score-col">
                  <div className="average-score">{course.averageScore}%</div>
                </div>
                
                <div className="table-cell actions-col">
                  <button className="action-icon-btn" title={t('instructor.progress.viewDetails')}>
                    <i className="fas fa-eye"></i>
                  </button>
                  <button className="action-icon-btn" title={t('instructor.progress.messageStudents')}>
                    <i className="fas fa-envelope"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="progress-tracking-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.progress.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="student-progress-tracking">
      <div className="progress-header">
        <h2>{t('instructor.progress.title')}</h2>
      </div>
      
      <div className="progress-tabs">
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => handleTabChange('overview')}
        >
          <i className="fas fa-chart-pie"></i> {t('instructor.progress.overview')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => handleTabChange('students')}
        >
          <i className="fas fa-user-graduate"></i> {t('instructor.progress.students')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => handleTabChange('courses')}
        >
          <i className="fas fa-book"></i> {t('instructor.progress.courses')}
        </button>
        {selectedStudent && (
          <button 
            className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => handleTabChange('details')}
          >
            <i className="fas fa-user"></i> {selectedStudent.name}
          </button>
        )}
      </div>
      
      <div className="progress-content">
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'students' && renderStudentsList()}
        {activeTab === 'courses' && renderCoursesTab()}
        {activeTab === 'details' && renderStudentDetails()}
      </div>
    </div>
  );
};

export default StudentProgressTracking;

