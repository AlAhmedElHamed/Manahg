import React, { useState, useEffect } from 'react';
import { 
  Card, Row, Col, Spinner, Alert, 
  OverlayTrigger, Tooltip, Badge
} from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './UserBadges.css';

/**
 * UserBadges Component
 * 
 * Displays badges earned by a user
 */
const UserBadges = ({ userId }) => {
  const { currentUser } = useAuth();
  const { courseId } = useParams();
  
  // State for badges
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Fetch user badges
  useEffect(() => {
    const fetchUserBadges = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Use the provided userId or current user's id
        const targetUserId = userId || currentUser._id;
        
        // Fetch user badges
        const response = await axios.get(`/api/users/${targetUserId}/badges`);
        setBadges(response.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching user badges:', err);
        setError(err.response?.data?.message || 'Failed to fetch user badges');
        setLoading(false);
      }
    };
    
    fetchUserBadges();
  }, [userId, currentUser._id]);
  
  // Group badges by category
  const groupBadgesByCategory = () => {
    return badges.reduce((acc, badge) => {
      const category = badge.badgeId.category;
      
      if (!acc[category]) {
        acc[category] = [];
      }
      
      acc[category].push(badge);
      
      return acc;
    }, {});
  };
  
  // Format category name
  const formatCategoryName = (category) => {
    return category
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  if (loading) {
    return (
      <div className="text-center my-4">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading badges...</p>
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
  
  if (badges.length === 0) {
    return (
      <Alert variant="info">
        <Alert.Heading>No Badges Yet</Alert.Heading>
        <p>
          No badges have been earned yet. Participate in courses, discussions, and peer reviews to earn badges!
        </p>
      </Alert>
    );
  }
  
  const groupedBadges = groupBadgesByCategory();
  
  return (
    <div className="user-badges">
      {Object.entries(groupedBadges).map(([category, categoryBadges]) => (
        <div key={category} className="badge-category mb-4">
          <h5 className="category-title">
            {formatCategoryName(category)} Badges
          </h5>
          
          <Row xs={2} sm={3} md={4} lg={5} className="g-3">
            {categoryBadges.map(badge => (
              <Col key={badge._id}>
                <OverlayTrigger
                  placement="top"
                  overlay={
                    <Tooltip>
                      <div className="badge-tooltip">
                        <h6>{badge.badgeId.name}</h6>
                        <p>{badge.badgeId.description}</p>
                        <div className="badge-meta">
                          <small>Earned: {formatDate(badge.earnedAt)}</small>
                          {badge.badgeId.pointsAwarded > 0 && (
                            <small className="points">+{badge.badgeId.pointsAwarded} points</small>
                          )}
                        </div>
                        {badge.courseId && (
                          <Badge bg="info" className="mt-1">
                            {badge.courseId.title}
                          </Badge>
                        )}
                      </div>
                    </Tooltip>
                  }
                >
                  <Card className="badge-card">
                    <div 
                      className="badge-icon" 
                      style={{ backgroundColor: badge.badgeId.color || '#007bff' }}
                    >
                      <i className={badge.badgeId.icon}></i>
                    </div>
                    <Card.Body>
                      <Card.Title className="badge-name">{badge.badgeId.name}</Card.Title>
                      <div className="badge-date">
                        {formatDate(badge.earnedAt)}
                      </div>
                    </Card.Body>
                  </Card>
                </OverlayTrigger>
              </Col>
            ))}
          </Row>
        </div>
      ))}
    </div>
  );
};

export default UserBadges;
