import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import UserBadges from '../gamification/UserBadges';
import './StudentDashboard.css';

/**
 * StudentUserBadges Component
 * 
 * Student-specific wrapper for the UserBadges component
 * Displays badges earned by the current student
 */
const StudentUserBadges = () => {
  const { t } = useTranslation('student');
  const { currentUser } = useAuth();

  return (
    <Container fluid className="student-user-badges">
      <Row>
        <Col>
          <div className="page-header mb-4">
            <h2 className="page-title">
              {t('badges.title', 'My Badges')}
            </h2>
            <p className="page-subtitle text-muted">
              {t('badges.subtitle', 'View all the badges you have earned throughout your learning journey')}
            </p>
          </div>
        </Col>
      </Row>
      
      <Row>
        <Col>
          <UserBadges userId={currentUser?.id} />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentUserBadges;