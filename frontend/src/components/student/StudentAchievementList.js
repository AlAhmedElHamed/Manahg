import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import AchievementDisplay from '../progress/AchievementDisplay';
import './StudentDashboard.css';

/**
 * StudentAchievementList Component
 * 
 * Student-specific wrapper for the AchievementDisplay component
 * Displays achievements earned by the current student
 */
const StudentAchievementList = () => {
  const { t } = useTranslation('student');
  const { currentUser } = useAuth();

  return (
    <Container fluid className="student-achievement-list">
      <Row>
        <Col>
          <div className="page-header mb-4">
            <h2 className="page-title">
              {t('achievements.title', 'My Achievements')}
            </h2>
            <p className="page-subtitle text-muted">
              {t('achievements.subtitle', 'View all your accomplishments and milestones reached during your learning journey')}
            </p>
          </div>
        </Col>
      </Row>
      
      <Row>
        <Col>
          <AchievementDisplay userId={currentUser?.id} />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentAchievementList;