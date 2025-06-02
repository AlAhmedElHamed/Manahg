import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Row, Col, Alert, Spinner, Button, Form, Table } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import { Bar, Line } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { FaPlay, FaBook, FaFileAlt, FaQuestionCircle, FaClock, FaEye, FaCheckCircle } from 'react-icons/fa';

// Register Chart.js components
Chart.register(...registerables);

const ContentHeatmap = () => {
  const { courseId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [heatmapData, setHeatmapData] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [lessonDetails, setLessonDetails] = useState(null);
  const [lessonLoading, setLessonLoading] = useState(false);

  useEffect(() => {
    const fetchHeatmapData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/analytics/courses/${courseId}/heatmap`);
        setHeatmapData(response.data);
        
        // Select first module by default if available
        if (response.data.contentStructure && response.data.contentStructure.length > 0) {
          setSelectedModule(response.data.contentStructure[0]);
        }
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load heatmap data');
        setLoading(false);
      }
    };

    fetchHeatmapData();
  }, [courseId]);

  const fetchLessonDetails = async (lessonId) => {
    try {
      setLessonLoading(true);
      const response = await axios.get(`/api/analytics/courses/${courseId}/lessons/${lessonId}/engagement`);
      setLessonDetails(response.data);
      setLessonLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load lesson details');
      setLessonLoading(false);
    }
  };

  const handleModuleSelect = (module) => {
    setSelectedModule(module);
    setSelectedLesson(null);
    setLessonDetails(null);
  };

  const handleLessonSelect = (lesson) => {
    setSelectedLesson(lesson);
    fetchLessonDetails(lesson._id);
  };

  const getContentTypeIcon = (type) => {
    switch (type) {
      case 'video':
        return <FaPlay className="me-2" />;
      case 'text':
        return <FaBook className="me-2" />;
      case 'pdf':
        return <FaFileAlt className="me-2" />;
      case 'quiz':
        return <FaQuestionCircle className="me-2" />;
      default:
        return <FaFileAlt className="me-2" />;
    }
  };

  const getEngagementColor = (value) => {
    if (value >= 75) return 'success';
    if (value >= 50) return 'info';
    if (value >= 25) return 'warning';
    return 'danger';
  };

  const formatTime = (minutes) => {
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = Math.round(minutes % 60);
      return `${hours}h ${mins}m`;
    }
  };

  const renderOverallStats = () => {
    if (!heatmapData || !heatmapData.overallStats) return null;
    
    const { overallStats } = heatmapData;
    
    return (
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <h2>{overallStats.totalStudents}</h2>
              <Card.Text>Total Students</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <h2>{overallStats.activeStudents}</h2>
              <Card.Text>Active Students (7 days)</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <h2>{formatTime(overallStats.avgEngagementTime)}</h2>
              <Card.Text>Avg. Engagement Time</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center h-100">
            <Card.Body>
              <h2>{Math.round(overallStats.avgCompletionPercentage)}%</h2>
              <Card.Text>Avg. Completion Rate</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  };

  const renderModuleSelector = () => {
    if (!heatmapData || !heatmapData.contentStructure) return null;
    
    return (
      <Form.Group className="mb-4">
        <Form.Label>Select Module</Form.Label>
        <Form.Select 
          value={selectedModule?._id || ''}
          onChange={(e) => {
            const moduleId = e.target.value;
            const module = heatmapData.contentStructure.find(m => m._id === moduleId);
            handleModuleSelect(module);
          }}
        >
          {heatmapData.contentStructure.map(module => (
            <option key={module._id} value={module._id}>
              {module.title}
            </option>
          ))}
        </Form.Select>
      </Form.Group>
    );
  };

  const renderLessonHeatmap = () => {
    if (!selectedModule || !selectedModule.lessons || selectedModule.lessons.length === 0) {
      return <Alert variant="info">No lessons found in this module.</Alert>;
    }
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h5 className="mb-0">Content Engagement Heatmap</h5>
        </Card.Header>
        <Card.Body>
          <Table hover responsive>
            <thead>
              <tr>
                <th>Lesson</th>
                <th>Type</th>
                <th>Views</th>
                <th>Unique Viewers</th>
                <th>Avg. Time</th>
                <th>Completion</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {selectedModule.lessons.map(lesson => (
                <tr 
                  key={lesson._id} 
                  className={selectedLesson && selectedLesson._id === lesson._id ? 'table-active' : ''}
                >
                  <td>{lesson.title}</td>
                  <td>{getContentTypeIcon(lesson.type)} {lesson.type}</td>
                  <td>
                    <span className="badge bg-primary rounded-pill">
                      <FaEye className="me-1" /> {lesson.engagement?.viewCount || 0}
                    </span>
                  </td>
                  <td>{lesson.engagement?.uniqueViewers || 0}</td>
                  <td>
                    <span className="badge bg-secondary rounded-pill">
                      <FaClock className="me-1" /> {formatTime(lesson.engagement?.avgTimeSpent || 0)}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex align-items-center">
                      <div className="progress flex-grow-1" style={{ height: '8px' }}>
                        <div 
                          className={`progress-bar bg-${getEngagementColor(lesson.engagement?.completionRate || 0)}`}
                          role="progressbar" 
                          style={{ width: `${lesson.engagement?.completionRate || 0}%` }}
                          aria-valuenow={lesson.engagement?.completionRate || 0} 
                          aria-valuemin="0" 
                          aria-valuemax="100"
                        ></div>
                      </div>
                      <span className="ms-2">{Math.round(lesson.engagement?.completionRate || 0)}%</span>
                    </div>
                  </td>
                  <td>
                    <Button 
                      size="sm" 
                      variant="outline-primary"
                      onClick={() => handleLessonSelect(lesson)}
                    >
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    );
  };

  const renderLessonDetails = () => {
    if (!selectedLesson || !lessonDetails) return null;
    
    const { lesson, summary, timePatterns, videoAnalytics } = lessonDetails;
    
    // Prepare time pattern data for chart
    const timeLabels = timePatterns.map(pattern => pattern._id);
    const viewCounts = timePatterns.map(pattern => pattern.count);
    const timeSpent = timePatterns.map(pattern => pattern.avgTimeSpent);
    
    const timePatternData = {
      labels: timeLabels,
      datasets: [
        {
          label: 'Views',
          data: viewCounts,
          backgroundColor: 'rgba(54, 162, 235, 0.5)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1,
          yAxisID: 'y'
        },
        {
          label: 'Avg. Time Spent (min)',
          data: timeSpent,
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1,
          type: 'line',
          yAxisID: 'y1'
        }
      ]
    };
    
    const timePatternOptions = {
      responsive: true,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      scales: {
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          title: {
            display: true,
            text: 'View Count'
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          grid: {
            drawOnChartArea: false,
          },
          title: {
            display: true,
            text: 'Time Spent (min)'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Date'
          }
        }
      }
    };
    
    // Prepare video segment data if available
    let videoSegmentData = null;
    let videoOptions = null;
    
    if (videoAnalytics && videoAnalytics.segmentHeatmap) {
      const segmentLabels = videoAnalytics.segmentHeatmap.map(segment => 
        `${Math.floor(segment.startTime / 60)}:${String(Math.floor(segment.startTime % 60)).padStart(2, '0')}`
      );
      
      const replayCounts = videoAnalytics.segmentHeatmap.map(segment => segment.replayCount);
      
      videoSegmentData = {
        labels: segmentLabels,
        datasets: [
          {
            label: 'Replay Count',
            data: replayCounts,
            backgroundColor: 'rgba(153, 102, 255, 0.5)',
            borderColor: 'rgba(153, 102, 255, 1)',
            borderWidth: 1
          }
        ]
      };
      
      videoOptions = {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Video Segment Replay Frequency'
          },
          tooltip: {
            callbacks: {
              title: function(context) {
                const index = context[0].dataIndex;
                const segment = videoAnalytics.segmentHeatmap[index];
                const startTime = `${Math.floor(segment.startTime / 60)}:${String(Math.floor(segment.startTime % 60)).padStart(2, '0')}`;
                const endTime = `${Math.floor(segment.endTime / 60)}:${String(Math.floor(segment.endTime % 60)).padStart(2, '0')}`;
                return `Time: ${startTime} - ${endTime}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Replay Count'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Video Timeline (min:sec)'
            }
          }
        }
      };
    }
    
    return (
      <div className="mt-4">
        <h4>
          {getContentTypeIcon(lesson.type)} {lesson.title} - Detailed Analytics
        </h4>
        
        <Row className="mb-4 mt-4">
          <Col md={3}>
            <Card className="text-center h-100">
              <Card.Body>
                <h2>{summary.totalViews}</h2>
                <Card.Text><FaEye className="me-1" /> Total Views</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center h-100">
              <Card.Body>
                <h2>{summary.uniqueViewers}</h2>
                <Card.Text>Unique Viewers</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center h-100">
              <Card.Body>
                <h2>{formatTime(summary.avgTimeSpent)}</h2>
                <Card.Text><FaClock className="me-1" /> Avg. Time Spent</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center h-100">
              <Card.Body>
                <h2>{Math.round(summary.completionRate)}%</h2>
                <Card.Text><FaCheckCircle className="me-1" /> Completion Rate</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        
        <Card className="mb-4">
          <Card.Header>
            <h5 className="mb-0">Engagement Over Time</h5>
          </Card.Header>
          <Card.Body>
            <Bar data={timePatternData} options={timePatternOptions} />
          </Card.Body>
        </Card>
        
        {videoSegmentData && (
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Video Engagement Heatmap</h5>
            </Card.Header>
            <Card.Body>
              <Bar data={videoSegmentData} options={videoOptions} />
              
              {videoAnalytics.speedDistribution && videoAnalytics.speedDistribution.length > 0 && (
                <div className="mt-4">
                  <h6>Playback Speed Distribution</h6>
                  <div className="d-flex justify-content-center">
                    {videoAnalytics.speedDistribution.map(item => (
                      <div key={item.speed} className="text-center mx-3">
                        <div className="badge bg-info fs-6 mb-2">{item.speed}x</div>
                        <div>{item.count} users</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        )}
        
        <Card>
          <Card.Header>
            <h5 className="mb-0">Student Engagement Details</h5>
          </Card.Header>
          <Card.Body>
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Views</th>
                  <th>Time Spent</th>
                  <th>Last Accessed</th>
                  <th>Completed</th>
                </tr>
              </thead>
              <tbody>
                {lessonDetails.engagementData.map(student => (
                  <tr key={student.studentId}>
                    <td>{student.student?.firstName} {student.student?.lastName}</td>
                    <td>{student.viewCount || 0}</td>
                    <td>{formatTime(student.timeSpent || 0)}</td>
                    <td>{new Date(student.lastAccessed).toLocaleDateString()}</td>
                    <td>
                      {student.completed ? (
                        <span className="text-success"><FaCheckCircle /> Yes</span>
                      ) : (
                        <span className="text-danger">No</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading content engagement data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error Loading Data</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }

  return (
    <div className="content-heatmap">
      <h2 className="mb-4">Content Engagement Heatmap</h2>
      <p className="text-muted mb-4">
        Visualize how students engage with your course content. Identify which lessons are most viewed,
        which ones students spend the most time on, and which content may need improvement.
      </p>
      
      {renderOverallStats()}
      {renderModuleSelector()}
      {renderLessonHeatmap()}
      
      {lessonLoading ? (
        <div className="text-center my-4">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading lesson details...</p>
        </div>
      ) : (
        renderLessonDetails()
      )}
    </div>
  );
};

export default ContentHeatmap;
