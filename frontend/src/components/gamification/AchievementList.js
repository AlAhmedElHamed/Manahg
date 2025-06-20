import React, { useState, useEffect } from 'react';
import { 
  Container, Row, Col, Card, Badge, Tabs, Tab, 
  Spinner, Alert, ProgressBar, Button, Modal
} from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './Gamification.css';
 


/**
 * AchievementList Component
 * 
 * Displays a list of achievements earned by the user
 */
const AchievementList = () => {
  const { currentUser } = useAuth();
  
  // State for achievements
  const [achievements, setAchievements] = useState({
    earned: [],
    inProgress: [],
    available: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for achievement details
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  
  // Fetch achievements
  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await axios.get('/api/achievements/my/achievements');
        setAchievements(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching achievements:', err);
        setError('Failed to load achievements. Please try again.');
        setLoading(false);
      }
    };
    
    fetchAchievements();
  }, []);
  
  // Handle view achievement details
  const handleViewAchievement = (achievement) => {
    setSelectedAchievement(achievement);
    setShowAchievementModal(true);
    
    // If achievement is earned and not viewed, mark as viewed
    if (achievement.earnedDate && !achievement.isViewed) {
      markAchievementAsViewed(achievement._id);
    }
  };
  
  // Mark achievement as viewed
  const markAchievementAsViewed = async (achievementId) => {
    try {
      await axios.put(`/api/achievements/view/${achievementId}`);
      
      // Update local state
      setAchievements(prev => ({
        ...prev,
        earned: prev.earned.map(a => 
          a._id === achievementId ? { ...a, isViewed: true } : a
        )
      }));
    } catch (err) {
      console.error('Error marking achievement as viewed:', err);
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
  
  // Get achievement icon
  const getAchievementIcon = (achievement) => {
    if (achievement.badgeImage) {
      return (
        <img 
          src={achievement.badgeImage} 
          alt={achievement.title} 
          className="achievement-badge-image"
        />
      );
    } else {
      return (
        <i 
          className={`fas fa-${achievement.icon}`} 
          style={{ color: achievement.iconColor || '#ffc107' }}
        ></i>
      );
    }
  };
  
  // Get category badge
  const getCategoryBadge = (category) => {
    const categoryMap = {
      'course': { bg: 'primary', icon: 'graduation-cap' },
      'quiz': { bg: 'info', icon: 'question-circle' },
      'assignment': { bg: 'success', icon: 'tasks' },
      'discussion': { bg: 'warning', icon: 'comments' },
      'engagement': { bg: 'danger', icon: 'users' },
      'milestone': { bg: 'secondary', icon: 'flag-checkered' },
      'custom': { bg: 'dark', icon: 'star' }
    };
    
    const { bg, icon } = categoryMap[category] || categoryMap.custom;
    
    return (
      <Badge bg={bg} className="achievement-category">
        <i className={`fas fa-${icon} me-1`}></i>
        {category.charAt(0).toUpperCase() + category.slice(1)}
      </Badge>
    );
  };
  
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading achievements...</p>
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
  
  return (
    <Container className="py-4">
      <h1 className="mb-4">Achievements</h1>
      
      <Tabs defaultActiveKey="earned" id="achievements-tabs" className="mb-4">
        <Tab eventKey="earned" title={`Earned (${achievements.earned.length})`}>
          {achievements.earned.length > 0 ? (
            <Row xs={1} md={2} lg={3} className="g-4">
              {achievements.earned.map(achievement => (
                <Col key={achievement._id}>
                  <Card 
                    className={`achievement-card h-100 ${!achievement.isViewed ? 'new-achievement' : ''}`}
                    onClick={() => handleViewAchievement(achievement)}
                  >
                    <Card.Body>
                      <div className="achievement-icon">
                        {getAchievementIcon(achievement)}
                        {!achievement.isViewed && (
                          <span className="new-badge">New</span>
                        )}
                      </div>
                      
                      <Card.Title>{achievement.title}</Card.Title>
                      
                      <div className="achievement-meta">
                        {getCategoryBadge(achievement.category)}
                        
                        <Badge bg="info" className="achievement-level">
                          Level {achievement.level}
                        </Badge>
                      </div>
                      
                      <Card.Text className="achievement-description">
                        {achievement.description}
                      </Card.Text>
                      
                      <div className="achievement-date">
                        Earned on {formatDate(achievement.earnedDate)}
                      </div>
                      
                      {achievement.xpReward > 0 && (
                        <div className="achievement-reward">
                          <i className="fas fa-star me-1"></i>
                          {achievement.xpReward} XP
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <div className="text-center py-5">
              <i className="fas fa-trophy mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
              <h4>No Achievements Yet</h4>
              <p className="text-muted">
                Complete activities and challenges to earn achievements.
              </p>
            </div>
          )}
        </Tab>
        
        <Tab eventKey="inProgress" title={`In Progress (${achievements.inProgress.length})`}>
          {achievements.inProgress.length > 0 ? (
            <Row xs={1} md={2} lg={3} className="g-4">
              {achievements.inProgress.map(achievement => (
                <Col key={achievement._id}>
                  <Card 
                    className="achievement-card h-100 in-progress"
                    onClick={() => handleViewAchievement(achievement)}
                  >
                    <Card.Body>
                      <div className="achievement-icon">
                        {getAchievementIcon(achievement)}
                      </div>
                      
                      <Card.Title>{achievement.title}</Card.Title>
                      
                      <div className="achievement-meta">
                        {getCategoryBadge(achievement.category)}
                        
                        <Badge bg="info" className="achievement-level">
                          Level {achievement.level}
                        </Badge>
                      </div>
                      
                      <Card.Text className="achievement-description">
                        {achievement.description}
                      </Card.Text>
                      
                      <div className="achievement-progress">
                        <ProgressBar 
                          now={achievement.progress} 
                          label={`${achievement.progress}%`}
                          variant="info"
                          className="mb-2"
                        />
                        <small className="text-muted">
                          {achievement.progress}% complete
                        </small>
                      </div>
                      
                      {achievement.xpReward > 0 && (
                        <div className="achievement-reward">
                          <i className="fas fa-star me-1"></i>
                          {achievement.xpReward} XP
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <div className="text-center py-5">
              <i className="fas fa-hourglass-half mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
              <h4>No Achievements In Progress</h4>
              <p className="text-muted">
                Start working towards achievements to see your progress here.
              </p>
            </div>
          )}
        </Tab>
        
        <Tab eventKey="available" title={`Available (${achievements.available.length})`}>
          {achievements.available.length > 0 ? (
            <Row xs={1} md={2} lg={3} className="g-4">
              {achievements.available.map(achievement => (
                <Col key={achievement._id}>
                  <Card 
                    className="achievement-card h-100 available"
                    onClick={() => handleViewAchievement(achievement)}
                  >
                    <Card.Body>
                      <div className="achievement-icon">
                        {getAchievementIcon(achievement)}
                      </div>
                      
                      <Card.Title>{achievement.title}</Card.Title>
                      
                      <div className="achievement-meta">
                        {getCategoryBadge(achievement.category)}
                        
                        <Badge bg="info" className="achievement-level">
                          Level {achievement.level}
                        </Badge>
                      </div>
                      
                      <Card.Text className="achievement-description">
                        {achievement.description}
                      </Card.Text>
                      
                      {achievement.xpReward > 0 && (
                        <div className="achievement-reward">
                          <i className="fas fa-star me-1"></i>
                          {achievement.xpReward} XP
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <div className="text-center py-5">
              <i className="fas fa-check-circle mb-3" style={{ fontSize: '3rem', color: '#ccc' }}></i>
              <h4>No Available Achievements</h4>
              <p className="text-muted">
                You've discovered all available achievements.
              </p>
            </div>
          )}
        </Tab>
      </Tabs>
      
      {/* Achievement Details Modal */}
      <Modal 
        show={showAchievementModal} 
        onHide={() => setShowAchievementModal(false)}
        centered
      >
        {selectedAchievement && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>{selectedAchievement.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="achievement-detail-content">
                <div className="achievement-detail-icon">
                  {getAchievementIcon(selectedAchievement)}
                </div>
                
                <div className="achievement-detail-meta">
                  {getCategoryBadge(selectedAchievement.category)}
                  
                  <Badge bg="info" className="achievement-level ms-2">
                    Level {selectedAchievement.level}
                  </Badge>
                  
                  {selectedAchievement.xpReward > 0 && (
                    <Badge bg="warning" className="ms-2">
                      <i className="fas fa-star me-1"></i>
                      {selectedAchievement.xpReward} XP
                    </Badge>
                  )}
                </div>
                
                <p className="achievement-detail-description mt-3">
                  {selectedAchievement.description}
                </p>
                
                {selectedAchievement.earnedDate ? (
                  <div className="achievement-detail-earned">
                    <i className="fas fa-check-circle me-2 text-success"></i>
                    Earned on {formatDate(selectedAchievement.earnedDate)}
                  </div>
                ) : selectedAchievement.progress > 0 ? (
                  <div className="achievement-detail-progress">
                    <h5>Progress</h5>
                    <ProgressBar 
                      now={selectedAchievement.progress} 
                      label={`${selectedAchievement.progress}%`}
                      variant="info"
                      className="mb-2"
                    />
                    <small className="text-muted">
                      {selectedAchievement.progress}% complete
                    </small>
                  </div>
                ) : (
                  <div className="achievement-detail-requirements">
                    <h5>How to Earn</h5>
                    <p>
                      Complete the required activities to earn this achievement.
                    </p>
                  </div>
                )}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button 
                variant="secondary" 
                onClick={() => setShowAchievementModal(false)}
              >
                Close
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </Container>
  );
};

export default AchievementList;
