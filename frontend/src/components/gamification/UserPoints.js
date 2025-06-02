import React, { useState, useEffect } from 'react';
import { 
  Card, Table, Spinner, Alert, 
  ProgressBar, Badge, Tabs, Tab
} from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './UserPoints.css';

/**
 * UserPoints Component
 * 
 * Displays points earned by a user
 */
const UserPoints = ({ userId }) => {
  const { currentUser } = useAuth();
  const { courseId } = useParams();
  
  // State for points
  const [pointsData, setPointsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Fetch user points
  useEffect(() => {
    const fetchUserPoints = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Use the provided userId or current user's id
        const targetUserId = userId || currentUser._id;
        
        // Prepare query params
        const params = {};
        if (courseId) {
          params.courseId = courseId;
        }
        
        // Fetch user points
        const response = await axios.get(`/api/users/${targetUserId}/points`, { params });
        setPointsData(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user points:', err);
        setError(err.response?.data?.message || 'Failed to fetch user points');
        setLoading(false);
      }
    };
    
    fetchUserPoints();
  }, [userId, currentUser._id, courseId]);
  
  // Format activity type
  const formatActivityType = (activityType) => {
    return activityType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Get activity icon
  const getActivityIcon = (activityType) => {
    switch (activityType) {
      case 'discussion_created':
        return 'fas fa-comments';
      case 'post_created':
        return 'fas fa-comment-dots';
      case 'post_liked':
        return 'fas fa-thumbs-up';
      case 'answer_marked':
        return 'fas fa-check-circle';
      case 'peer_review_completed':
        return 'fas fa-user-check';
      case 'badge_earned':
        return 'fas fa-award';
      case 'quiz_completed':
        return 'fas fa-clipboard-check';
      case 'assignment_completed':
        return 'fas fa-tasks';
      case 'course_completed':
        return 'fas fa-graduation-cap';
      case 'streak_bonus':
        return 'fas fa-fire';
      case 'instructor_awarded':
        return 'fas fa-star';
      default:
        return 'fas fa-plus-circle';
    }
  };
  
  if (loading) {
    return (
      <div className="text-center my-4">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading points data...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }
  
  if (!pointsData || pointsData.totalPoints === 0) {
    return (
      <Alert variant="info">
        <Alert.Heading>No Points Yet</Alert.Heading>
        <p>
          No points have been earned yet. Participate in courses, discussions, and peer reviews to earn points!
        </p>
      </Alert>
    );
  }
  
  return (
    <div className="user-points">
      <Card className="points-summary mb-4">
        <Card.Body>
          <div className="row">
            <div className="col-md-4">
              <div className="total-points">
                <h2>{pointsData.totalPoints}</h2>
                <p>Total Points</p>
              </div>
            </div>
            
            <div className="col-md-8">
              <h5>Points by Activity</h5>
              <div className="activity-points">
                {Object.entries(pointsData.pointsByActivity).map(([activity, points]) => (
                  <div key={activity} className="activity-item">
                    <div className="activity-info">
                      <div className="activity-icon">
                        <i className={getActivityIcon(activity)}></i>
                      </div>
                      <div className="activity-name">
                        {formatActivityType(activity)}
                      </div>
                      <div className="activity-value">
                        {points} points
                      </div>
                    </div>
                    <ProgressBar 
                      now={(points / pointsData.totalPoints) * 100} 
                      className="activity-progress"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>
      
      <Tabs defaultActiveKey="history" className="mb-4">
        <Tab eventKey="history" title="Points History">
          <div className="table-responsive">
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Description</th>
                  <th>Points</th>
                  <th>Course</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {pointsData.pointsHistory.map(record => (
                  <tr key={record._id}>
                    <td>
                      <div className="activity-type">
                        <i className={`${getActivityIcon(record.activityType)} me-2`}></i>
                        {formatActivityType(record.activityType)}
                      </div>
                    </td>
                    <td>{record.description}</td>
                    <td className="points-value">+{record.points}</td>
                    <td>
                      {record.courseId ? (
                        record.courseId.title
                      ) : (
                        <Badge bg="secondary">Global</Badge>
                      )}
                    </td>
                    <td>{formatDate(record.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Tab>
        
        <Tab eventKey="courses" title="Points by Course">
          <div className="course-points">
            {pointsData.pointsByCourse.map(course => (
              <div key={course.courseId || 'global'} className="course-item">
                <div className="course-info">
                  <div className="course-name">
                    {course.courseName}
                  </div>
                  <div className="course-points-value">
                    {course.points} points
                  </div>
                </div>
                <ProgressBar 
                  now={(course.points / pointsData.totalPoints) * 100} 
                  className="course-progress"
                />
              </div>
            ))}
          </div>
        </Tab>
      </Tabs>
    </div>
  );
};

export default UserPoints;
