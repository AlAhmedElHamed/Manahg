import React, {useState, useEffect, useRef, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Chart, registerables } from 'chart.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useTranslation } from 'react-i18next';
import './ProgressReport.css';

// Register Chart.js components
Chart.register(...registerables);

const ProgressReport = () => {
  const { userId, courseId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState('month');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  
  const activityChartRef = useRef(null);
  const progressChartRef = useRef(null);
  const reportRef = useRef(null);
  
  useEffect(() => {
    const fetchReportData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/progress/report`, {
          params: {
            userId,
            courseId,
            dateRange
          }
        });
        setReportData(response.data);
      } catch (err) {
        setError('Failed to load progress report. Please try again later.');
        console.error('Error fetching progress report:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [userId, courseId, dateRange]);

  useEffect(() => {
    if (reportData && !loading) {
      renderCharts();
    }
  }, [reportData, loading]);

  const renderCharts = () => {
    // Destroy existing charts if they exist
    if (activityChartRef.current && activityChartRef.current.chart) {
      activityChartRef.current.chart.destroy();
    }
    
    if (progressChartRef.current && progressChartRef.current.chart) {
      progressChartRef.current.chart.destroy();
    }
    
    // Activity Chart
    if (activityChartRef.current) {
      const ctx = activityChartRef.current.getContext('2d');
      activityChartRef.current.chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: reportData.activityData.labels,
          datasets: [{
            label: 'Learning Activity (minutes)',
            data: reportData.activityData.values,
            backgroundColor: 'rgba(0, 123, 255, 0.1)',
            borderColor: 'rgba(0, 123, 255, 1)',
            borderWidth: 2,
            tension: 0.4,
            fill: true,
            pointBackgroundColor: 'rgba(0, 123, 255, 1)',
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'top'
            },
            tooltip: {
              mode: 'index',
              intersect: false,
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              padding: 10,
              cornerRadius: 4
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(0, 0, 0, 0.05)'
              }
            },
            x: {
              grid: {
                display: false
              }
            }
          }
        }
      });
    }
    
    // Progress Chart
    if (progressChartRef.current) {
      const ctx = progressChartRef.current.getContext('2d');
      progressChartRef.current.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: reportData.progressData.labels,
          datasets: [{
            label: 'Progress (%)',
            data: reportData.progressData.values,
            backgroundColor: [
              'rgba(40, 167, 69, 0.7)',  // Green
              'rgba(255, 193, 7, 0.7)',  // Yellow
              'rgba(23, 162, 184, 0.7)', // Cyan
              'rgba(111, 66, 193, 0.7)', // Purple
              'rgba(253, 126, 20, 0.7)'  // Orange
            ],
            borderColor: [
              'rgba(40, 167, 69, 1)',
              'rgba(255, 193, 7, 1)',
              'rgba(23, 162, 184, 1)',
              'rgba(111, 66, 193, 1)',
              'rgba(253, 126, 20, 1)'
            ],
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              padding: 10,
              cornerRadius: 4
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              grid: {
                color: 'rgba(0, 0, 0, 0.05)'
              },
              ticks: {
                callback: function(value) {
                  return value + '%';
                }
              }
            },
            x: {
              grid: {
                display: false
              }
            }
          }
        }
      });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const handleDateRangeChange = (range) => {
    setDateRange(range);
  };

  const generatePDF = async () => {
    if (!reportRef.current) return;
    
    try {
      setIsGeneratingPDF(true);
      
      const reportElement = reportRef.current;
      const canvas = await html2canvas(reportElement, {
        scale: 2,
        logging: false,
        useCORS: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 30;
      
      pdf.setFontSize(18);
      pdf.text('Progress Report', pdfWidth / 2, 15, { align: 'center' });
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`progress_report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (loading) {
    return (
      <div className="progress-report loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading progress report...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="progress-report error">
        <div className="alert alert-danger">{error}</div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="progress-report error">
        <div className="alert alert-danger">{t('progress.reportNotFound')}</div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/dashboard')}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="progress-report">
      <div className="report-header">
        <div className="header-left">
          <h1>Progress Report</h1>
          <p>Detailed insights into your learning journey</p>
        </div>
        <div className="header-right">
          <div className="date-range-selector">
            <button 
              className={`range-btn ${dateRange === 'week' ? 'active' : ''}`}
              onClick={() => handleDateRangeChange('week')}
            >
              Week
            </button>
            <button 
              className={`range-btn ${dateRange === 'month' ? 'active' : ''}`}
              onClick={() => handleDateRangeChange('month')}
            >
              Month
            </button>
            <button 
              className={`range-btn ${dateRange === 'year' ? 'active' : ''}`}
              onClick={() => handleDateRangeChange('year')}
            >
              Year
            </button>
          </div>
          <button 
            className="btn btn-primary"
            onClick={generatePDF}
            disabled={isGeneratingPDF}
          >
            {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
          </button>
        </div>
      </div>
      
      <div className="report-content" ref={reportRef}>
        <div className="report-section user-info">
          <div className="user-details">
            <h2>{reportData.userInfo.name}</h2>
            <p>{reportData.userInfo.email}</p>
            <p>Report generated on {formatDate(new Date())}</p>
          </div>
        </div>
        
        <div className="report-section summary-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{reportData.summary.coursesCompleted}</div>
              <div className="stat-label">Courses Completed</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-book-open"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{reportData.summary.lessonsCompleted}</div>
              <div className="stat-label">Lessons Completed</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-clock"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{reportData.summary.totalHours}</div>
              <div className="stat-label">Hours of Learning</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-trophy"></i>
            </div>
            <div className="stat-content">
              <div className="stat-value">{reportData.summary.achievementsEarned}</div>
              <div className="stat-label">Achievements Earned</div>
            </div>
          </div>
        </div>
        
        <div className="report-section charts-container">
          <div className="chart-card">
            <h3>Learning Activity Over Time</h3>
            <div className="chart-container">
              <canvas ref={activityChartRef}></canvas>
            </div>
          </div>
          
          <div className="chart-card">
            <h3>Progress by Course</h3>
            <div className="chart-container">
              <canvas ref={progressChartRef}></canvas>
            </div>
          </div>
        </div>
        
        <div className="report-section course-progress-list">
          <h3>Course Details</h3>
          
          {reportData.courses.length === 0 ? (
            <div className="no-courses">
              <p>No course data available.</p>
            </div>
          ) : (
            <div className="courses-table">
              <div className="table-header">
                <div className="table-cell course-name">Course Name</div>
                <div className="table-cell progress">Progress</div>
                <div className="table-cell status">Status</div>
                <div className="table-cell last-activity">Last Activity</div>
              </div>
              
              {reportData.courses.map(course => (
                <div key={course.id} className="table-row">
                  <div className="table-cell course-name">{course.title}</div>
                  <div className="table-cell progress">
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${course.progress}%` }}
                      ></div>
                    </div>
                    <span className="progress-value">{course.progress}%</span>
                  </div>
                  <div className="table-cell status">
                    <span className={`status-badge status-${course.status}`}>
                      {course.status === 'completed' ? 'Completed' : 
                       course.status === 'in_progress' ? 'In Progress' : 
                       'Not Started'}
                    </span>
                  </div>
                  <div className="table-cell last-activity">
                    {formatDate(course.lastActivity)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="report-section recent-achievements">
          <h3>Recent Achievements</h3>
          
          {reportData.recentAchievements.length === 0 ? (
            <div className="no-achievements">
              <p>No recent achievements.</p>
            </div>
          ) : (
            <div className="achievements-list">
              {reportData.recentAchievements.map(achievement => (
                <div key={achievement.id} className="achievement-item">
                  <div className="achievement-icon">
                    <i className={`fas ${achievement.icon || 'fa-award'}`}></i>
                  </div>
                  <div className="achievement-info">
                    <div className="achievement-title">{achievement.title}</div>
                    <div className="achievement-date">
                      Earned on {formatDate(achievement.dateEarned)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="report-section recommendations">
          <h3>Recommendations</h3>
          
          {reportData.recommendations.length === 0 ? (
            <div className="no-recommendations">
              <p>No recommendations available.</p>
            </div>
          ) : (
            <div className="recommendations-list">
              {reportData.recommendations.map((recommendation, index) => (
                <div key={index} className="recommendation-item">
                  <div className="recommendation-icon">
                    <i className={`fas ${
                      recommendation.type === 'course' ? 'fa-graduation-cap' : 
                      recommendation.type === 'resource' ? 'fa-book' : 
                      'fa-lightbulb'
                    }`}></i>
                  </div>
                  <div className="recommendation-content">
                    <div className="recommendation-title">{recommendation.title}</div>
                    <div className="recommendation-description">{recommendation.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressReport;

