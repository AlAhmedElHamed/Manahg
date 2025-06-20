import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import Leaderboard from '../gamification/Leaderboard';
import './StudentDashboard.css';

/**
 * StudentLeaderboard Component
 * 
 * Student-specific wrapper for the Leaderboard component
 * Displays course leaderboard for students
 */
const StudentLeaderboard = () => {
  const { t } = useTranslation('student');

  return (
    <Container fluid className="student-leaderboard">
      <Row>
        <Col>
          <div className="page-header mb-4">
            <h2 className="page-title">
              {t('leaderboard.title', 'Leaderboard')}
            </h2>
            <p className="page-subtitle text-muted">
              {t('leaderboard.subtitle', 'See how you rank among your peers in courses and overall performance')}
            </p>
          </div>
        </Col>
      </Row>
      
      <Row>
        <Col>
          <Leaderboard limit={50} />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentLeaderboard;