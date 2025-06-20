import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import UserPoints from '../gamification/UserPoints';
import './StudentDashboard.css';

/**
 * StudentUserPoints Component
 * 
 * Student-specific wrapper for the UserPoints component
 * Displays points earned by the current student
 */
const StudentUserPoints = () => {
  const { t } = useTranslation('student');
  const { currentUser } = useAuth();

  return (
    <Container fluid className="student-user-points">
      <Row>
        <Col>
          <div className="page-header mb-4">
            <h2 className="page-title">
              {t('points.title', 'My Points')}
            </h2>
            <p className="page-subtitle text-muted">
              {t('points.subtitle', 'Track your points earned from completing courses, assignments, and activities')}
            </p>
          </div>
        </Col>
      </Row>
      
      <Row>
        <Col>
          <UserPoints userId={currentUser?.id} />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentUserPoints;