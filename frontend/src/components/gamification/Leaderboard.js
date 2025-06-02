import React, { useState, useEffect } from 'react';
import { 
  Card, Table, Spinner, Alert, 
  Badge, Dropdown, Button
} from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './Leaderboard.css';

/**
 * Leaderboard Component
 * 
 * Displays a leaderboard of top-performing students
 */
const Leaderboard = ({ limit = 10 }) => {
  const { currentUser } = useAuth();
  const { courseId } = useParams();
  
  // State for leaderboard data
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeframe, setTimeframe] = useState('all_time');
  
  // Fetch leaderboard data
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Prepare query params
        const params = { limit };
        
        if (courseId) {
          params.courseId = courseId;
        }
        
        if (timeframe !== 'all_time') {
          params.timeframe = timeframe;
        }
        
        // Fetch leaderboard
        const response = await axios.get('/api/leaderboard', { params });
        setLeaderboard(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
        setError(err.response?.data?.message || 'Failed to fetch leaderboard');
        setLoading(false);
      }
    };
    
    fetchLeaderboard();
  }, [courseId, limit, timeframe]);
  
  // Get medal for top positions
  const getMedal = (position) => {
    switch (position) {
      case 0:
        return <i className="fas fa-medal text-warning medal-icon" title="1st Place"></i>;
      case 1:
        return <i className="fas fa-medal text-secondary medal-icon" title="2nd Place"></i>;
      case 2:
        return <i className="fas fa-medal text-bronze medal-icon" title="3rd Place"></i>;
      default:
        return null;
    }
  };
  
  // Check if current user is in leaderboard
  const isCurrentUserInLeaderboard = () => {
    return leaderboard.some(user => user.userId === currentUser._id);
  };
  
  // Get current user's position
  const getCurrentUserPosition = () => {
    const userIndex = leaderboard.findIndex(user => user.userId === currentUser._id);
    return userIndex !== -1 ? userIndex + 1 : null;
  };
  
  if (loading) {
    return (
      <div className="text-center my-4">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading leaderboard...</p>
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
  
  if (leaderboard.length === 0) {
    return (
      <Alert variant="info">
        <Alert.Heading>No Data Yet</Alert.Heading>
        <p>
          There's no leaderboard data available yet. Start participating to earn points and appear on the leaderboard!
        </p>
      </Alert>
    );
  }
  
  return (
    <div className="leaderboard">
      <Card>
        <Card.Header className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            {courseId ? 'Course Leaderboard' : 'Global Leaderboard'}
          </h5>
          
          <Dropdown>
            <Dropdown.Toggle variant="outline-secondary" size="sm" id="timeframe-dropdown">
              {timeframe === 'all_time' && 'All Time'}
              {timeframe === 'this_week' && 'This Week'}
              {timeframe === 'this_month' && 'This Month'}
            </Dropdown.Toggle>
            
            <Dropdown.Menu>
              <Dropdown.Item 
                active={timeframe === 'all_time'} 
                onClick={() => setTimeframe('all_time')}
              >
                All Time
              </Dropdown.Item>
              <Dropdown.Item 
                active={timeframe === 'this_week'} 
                onClick={() => setTimeframe('this_week')}
              >
                This Week
              </Dropdown.Item>
              <Dropdown.Item 
                active={timeframe === 'this_month'} 
                onClick={() => setTimeframe('this_month')}
              >
                This Month
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </Card.Header>
        
        <Card.Body>
          <div className="table-responsive">
            <Table className="leaderboard-table">
              <thead>
                <tr>
                  <th width="10%">Rank</th>
                  <th width="50%">Student</th>
                  <th width="20%">Points</th>
                  <th width="20%">Profile</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((user, index) => (
                  <tr 
                    key={user.userId} 
                    className={user.userId === currentUser._id ? 'current-user' : ''}
                  >
                    <td className="rank-cell">
                      <div className="rank">
                        {getMedal(index) || <span>{index + 1}</span>}
                      </div>
                    </td>
                    <td>
                      <div className="user-info">
                        <img 
                          src={user.avatar || '/default-avatar.png'} 
                          alt={user.name} 
                          className="user-avatar"
                        />
                        <div className="user-name">
                          {user.name}
                          {user.userId === currentUser._id && (
                            <Badge bg="primary" className="ms-2">You</Badge>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="points-cell">
                      <div className="points">
                        <i className="fas fa-star me-1 text-warning"></i>
                        {user.totalPoints}
                      </div>
                    </td>
                    <td>
                      <Link to={`/profile/${user.userId}`}>
                        <Button variant="outline-primary" size="sm">
                          View Profile
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          
          {!isCurrentUserInLeaderboard() && (
            <div className="current-user-position mt-3">
              <Alert variant="light">
                <div className="d-flex align-items-center">
                  <div className="me-3">
                    <i className="fas fa-info-circle text-primary"></i>
                  </div>
                  <div>
                    You're not on the leaderboard yet. Start participating to earn points!
                  </div>
                </div>
              </Alert>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default Leaderboard;
