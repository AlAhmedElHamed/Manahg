import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, ProgressBar, Badge, 
  Spinner, Alert, Tabs, Tab, ListGroup, Button
} from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './Gamification.css';

/**
 * UserLevel Component
 * 
 * Displays user's level, XP, and progression
 */
const UserLevel = () => {
  const { currentUser } = useAuth();
  
  // State for user level
  const [userLevel, setUserLevel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for XP history
  const [xpHistory, setXpHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  
  // State for level history
  const [levelHistory, setLevelHistory] = useState([]);
  const [loadingLevelHistory, setLoadingLevelHistory] = useState(false);
  
  // Fetch user level
  useEffect(() => {
    const fetchUserLevel = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get('/api/levels/my/level');
        setUserLevel(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user level:', err);
        setError('Failed to load level information. Please try again.');
        setLoading(false);
      }
    };
    
    fetchUserLevel();
  }, []);
  
  // Fetch XP history
  const fetchXpHistory = async () => {
    if (xpHistory.length > 0) return;
    
    try {
      setLoadingHistory(true);
      
      const response = await axios.get('/api/levels/my/xp-history');
      setXpHistory(response.data);
      
      setLoadingHistory(false);
    } catch (err) {
      console.error('Error fetching XP history:', err);
      setLoadingHistory(false);
    }
  };
  
  // Fetch level history
  const fetchLevelHistory = async () => {
    if (levelHistory.length > 0) return;
    
    try {
      setLoadingLevelHistory(true);
      
      const response = await axios.get('/api/levels/my/level-history');
      setLevelHistory(response.data);
      
      setLoadingLevelHistory(false);
    } catch (err) {
      console.error('Error fetching level history:', err);
      setLoadingLevelHistory(false);
    }
  };
  
  // Handle tab change
  const handleTabChange = (key) => {
    if (key === 'xp-history') {
      fetchXpHistory();
    } else if (key === 'level-history') {
      fetchLevelHistory();
    }
  };
  
  // Update streak
  const updateStreak = async () => {
    try {
      const response = await axios.post('/api/levels/my/streak');
      
      // Update user level with new streak
      setUserLevel(prev => ({
        ...prev,
        streak: response.data.streak
      }));
    } catch (err) {
      console.error('Error updating streak:', err);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  // Format time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Get XP source icon
  const getXpSourceIcon = (source) => {
    const sourceMap = {
      'course_completion': 'graduation-cap',
      'lesson_completion': 'book',
      'quiz_completion': 'clipboard-check',
      'assignment_completion': 'tasks',
      'discussion_participation': 'comments',
      'streak_bonus': 'fire',
      'achievement_earned': 'trophy',
      'challenge_completed': 'flag',
      'study_group': 'users',
      'live_session': 'video',
      'admin_award': 'award',
      'other': 'star'
    };
    
    return sourceMap[source] || 'star';
  };
  
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading level information...</p>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
        </Alert>
      </Container>
    );
  }
  
  if (!userLevel) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Level Information Not Found</Alert.Heading>
          <p>We couldn't find your level information. Please try again later.</p>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">My Progress</h1>
      
      <Row className="mb-4">
        <Col md={8}>
          <Card className="level-card">
            <Card.Body>
              <div className="level-header">
                <div className="level-info">
                  <h2>Level {userLevel.level}</h2>
                  <p className="text-muted mb-0">
                    {userLevel.xpToNextLevel} XP to Level {userLevel.level + 1}
                  </p>
                </div>
                
                <div className="level-badge">
                  <span className="level-number">{userLevel.level}</span>
                </div>
              </div>
              
              <div className="level-progress mt-4">
                <div className="d-flex justify-content-between mb-1">
                  <span>Level {userLevel.level}</span>
                  <span>Level {userLevel.level + 1}</span>
                </div>
                <ProgressBar 
                  now={userLevel.levelProgress} 
                  variant="success"
                  className="level-progress-bar"
                />
                <div className="d-flex justify-content-between mt-1">
                  <span>{userLevel.currentLevelXp} XP</span>
                  <span>{userLevel.nextLevelXp} XP</span>
                </div>
              </div>
              
              <div className="total-xp mt-4">
                <h5>Total XP: {userLevel.xp}</h5>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card className="streak-card">
            <Card.Body>
              <h4>Activity Streak</h4>
              
              <div className="streak-info">
                <div className="streak-current">
                  <div className="streak-number">{userLevel.streak?.current || 0}</div>
                  <div className="streak-label">Current Streak</div>
                </div>
                
                <div className="streak-divider"></div>
                
                <div className="streak-longest">
                  <div className="streak-number">{userLevel.streak?.longest || 0}</div>
                  <div className="streak-label">Longest Streak</div>
                </div>
              </div>
              
              <div className="streak-last-activity mt-3">
                <small className="text-muted">
                  {userLevel.streak?.lastActivityDate ? (
                    <>Last activity: {formatDate(userLevel.streak.lastActivityDate)}</>
                  ) : (
                    <>No activity recorded yet</>
                  )}
                </small>
              </div>
              
              <Button 
                variant="outline-primary" 
                className="w-100 mt-3"
                onClick={updateStreak}
              >
                <i className="fas fa-check-circle me-2"></i>
                Check In Today
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Tabs 
        defaultActiveKey="xp-history" 
        id="level-tabs" 
        className="mb-4"
        onSelect={handleTabChange}
      >
        <Tab eventKey="xp-history" title="XP History">
          {loadingHistory ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="primary" size="sm" />
              <p className="mt-2">Loading XP history...</p>
            </div>
          ) : xpHistory.length > 0 ? (
            <ListGroup variant="flush" className="xp-history-list">
              {xpHistory.map((item, index) => (
                <ListGroup.Item key={index} className="xp-history-item">
                  <div className="xp-history-icon">
                    <i className={`fas fa-${getXpSourceIcon(item.source)}`}></i>
                  </div>
                  
                  <div className="xp-history-content">
                    <div className="xp-history-description">
                      {item.description || `XP from ${item.source.replace('_', ' ')}`}
                    </div>
                    
                    <div className="xp-history-meta">
                      <small className="text-muted">
                        {formatDate(item.earnedDate)} at {formatTime(item.earnedDate)}
                      </small>
                    </div>
                  </div>
                  
                  <div className="xp-history-amount">
                    <Badge bg="success">+{item.amount} XP</Badge>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          ) : (
            <div className="text-center py-4">
              <i className="fas fa-history mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
              <h4>No XP History</h4>
              <p className="text-muted">
                Complete activities to earn XP and see your history here.
              </p>
            </div>
          )}
        </Tab>
        
        <Tab eventKey="level-history" title="Level History">
          {loadingLevelHistory ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="primary" size="sm" />
              <p className="mt-2">Loading level history...</p>
            </div>
          ) : levelHistory.length > 0 ? (
            <ListGroup variant="flush" className="level-history-list">
              {levelHistory.map((item, index) => (
                <ListGroup.Item key={index} className="level-history-item">
                  <div className="level-history-icon">
                    <div className="level-up-badge">
                      {item.level}
                    </div>
                  </div>
                  
                  <div className="level-history-content">
                    <div className="level-history-title">
                      Reached Level {item.level}
                    </div>
                    
                    <div className="level-history-meta">
                      <small className="text-muted">
                        {formatDate(item.earnedDate)} at {formatTime(item.earnedDate)}
                      </small>
                    </div>
                    
                    {item.rewards && item.rewards.length > 0 && (
                      <div className="level-history-rewards mt-2">
                        <small className="text-muted">Rewards:</small>
                        <div className="level-rewards-list">
                          {item.rewards.map((reward, rewardIndex) => (
                            <Badge 
                              key={rewardIndex} 
                              bg="info" 
                              className="me-1 mt-1"
                            >
                              {reward.description}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="level-history-xp">
                    <Badge bg="primary">{item.xpRequired} XP</Badge>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          ) : (
            <div className="text-center py-4">
              <i className="fas fa-level-up-alt mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
              <h4>No Level History</h4>
              <p className="text-muted">
                Earn XP to level up and see your level history here.
              </p>
            </div>
          )}
        </Tab>
      </Tabs>
    </Container>
  );
};

export default UserLevel;
