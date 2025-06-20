import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import UserLevel from '../gamification/UserLevel';
import './StudentDashboard.css';

/**
 * StudentUserLevel Component
 * 
 * Student-specific wrapper for the UserLevel component
 * Displays the current level and progress of the student
 */
const StudentUserLevel = () => {
  const { t } = useTranslation('student');
  const { currentUser } = useAuth();

  return (
    <Container fluid className="student-user-level">
      <Row>
        <Col>
          <div className="page-header mb-4">
            <h2 className="page-title">
              {t('level.title', 'My Level')}
            </h2>
            <p className="page-subtitle text-muted">
              {t('level.subtitle', 'Track your learning progress and see how close you are to the next level')}
            </p>
          </div>
        </Col>
      </Row>
      
      <Row>
        <Col>
          <UserLevel userId={currentUser?.id} />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentUserLevel;