import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { Progress } from '../../common/feedback';
import { LineChart } from '../../common/charts';
import './LearningProgress.css';
 


/**
 * LearningProgress component for the Student Dashboard
 * Displays course completion, learning streaks, and assessment performance
 */
const LearningProgress = ({ studentId }) => {
  const [courses, setCourses] = useState([]);
  const [learningStreak, setLearningStreak] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [assessmentScores, setAssessmentScores] = useState([]);
  const [loading, setLoading] = useState(true);
  
  
const fetchProgressData = useCallback(async () => {
    try {
      setLoading(true);
      
      // In a real implementation, these would be API calls
      // For now, we'll use mock data
      
      const mockCourses = [
        {
          id: 1,
          title: 'Web Development Fundamentals',
          progress: 75,
          lastAccessed: '2025-05-22'
        }
      ];
        
        // Mock learning streak (days in a row)
        const mockLearningStreak = 7;
        
        // Mock time spent (hours)
        const mockTimeSpent = 42;
      const mockAssessmentScores = [
        { id: 1, name: 'React Quiz 1', score: 95, date: '2025-01-15' },
        { id: 2, name: 'JavaScript Test', score: 88, date: '2025-01-20' },
        { id: 3, name: 'CSS Assessment', score: 92, date: '2025-01-25' },
        { id: 4, name: 'Node.js Evaluation', score: 82, date: '2025-05-20' }
      ];
        
        setCourses(mockCourses);
        setLearningStreak(mockLearningStreak);
        setTimeSpent(mockTimeSpent);
        setAssessmentScores(mockAssessmentScores);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching progress data:', error);
        setLoading(false);
      }
    }, []);

  const { t } = useTranslation('courses');

  // Fetch student progress data
  useEffect(() => {
    
    
    fetchProgressData();
  }, [studentId, fetchProgressData]);
  
  // Calculate overall progress across all courses
  const calculateOverallProgress = () => {
    if (courses.length === 0) return 0;
    
    const totalProgress = courses.reduce((sum, course) => sum + course.progress, 0);
    return Math.round(totalProgress / courses.length);
  };
  
  const assessmentChartData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Assessment Scores',
        data: [85, 92, 78, 96],
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.1)',
        fill: true
      }
    ]
  };
  
  if (loading) {
    return <div className="loading-state">Loading progress data...</div>;
  }
  
  return (
    <div className="learning-progress">
      <div className="progress-header">
        <h2>{t('student.progress.title')}</h2>
      </div>
      
      <div className="progress-overview">
        <div className="overall-progress-card">
          <h3>{t('student.progress.overallProgress')}</h3>
          <div className="overall-progress-value">{calculateOverallProgress()}%</div>
          <Progress 
            value={calculateOverallProgress()} 
            variant="primary" 
            size="lg" 
            showLabel 
          />
        </div>
        
        <div className="progress-stats-card">
          <div className="progress-stat">
            <div className="stat-label">{t('student.progress.learningStreak')}</div>
            <div className="stat-value">{learningStreak} {t('student.progress.days')}</div>
          </div>
          <div className="progress-stat">
            <div className="stat-label">{t('student.progress.timeSpent')}</div>
            <div className="stat-value">{timeSpent} {t('student.progress.hours')}</div>
          </div>
          <div className="progress-stat">
            <div className="stat-label">{t('student.progress.coursesInProgress')}</div>
            <div className="stat-value">{courses.length}</div>
          </div>
        </div>
      </div>
      
      <div className="course-progress-section">
        <h3>{t('student.progress.courseProgress')}</h3>
        <div className="course-progress-list">
          {courses.map(course => (
            <div key={course.id} className="course-progress-item">
              <div className="course-info">
                <h4>{course.title}</h4>
                <div className="course-progress-details">
                  <span>{course.completedLessons}/{course.totalLessons} {t('student.progress.lessonsCompleted')}</span>
                  <span className="last-accessed">{t('student.progress.lastAccessed')}: {course.lastAccessed}</span>
                </div>
              </div>
              <div className="course-progress-bar">
                <Progress 
                  value={course.progress} 
                  variant={course.progress > 75 ? 'success' : course.progress > 25 ? 'primary' : 'warning'} 
                  showLabel 
                />
              </div>
              <button className="continue-course-btn">
                {t('student.progress.continue')}
              </button>
            </div>
          ))}
        </div>
      </div>
      
      <div className="assessment-performance">
        <h3>{t('student.progress.assessmentPerformance')}</h3>
        <div className="assessment-chart">
          <LineChart 
            labels={assessmentChartData.labels}
            datasets={assessmentChartData.datasets}
            height="250px"
          />
        </div>
        <div className="assessment-list">
          <div className="assessment-list-header">
            <div className="assessment-name-col">{t('student.progress.assessmentName')}</div>
            <div className="assessment-score-col">{t('student.progress.score')}</div>
            <div className="assessment-date-col">{t('student.progress.date')}</div>
          </div>
          {assessmentScores.map((assessment, index) => (
            <div key={index} className="assessment-list-item">
              <div className="assessment-name-col">{assessment.name}</div>
              <div className="assessment-score-col">
                <span className={`score-badge ${assessment.score >= 90 ? 'excellent' : assessment.score >= 75 ? 'good' : 'needs-improvement'}`}>
                  {assessment.score}%
                </span>
              </div>
              <div className="assessment-date-col">{assessment.date}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LearningProgress;

