import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import LiveSessionList from '../studyGroups/LiveSessionList';
import './StudentDashboard.css';

/**
 * StudentLiveSessionList Component
 * 
 * Student-specific wrapper for the LiveSessionList component
 * Displays live study sessions available to students
 */
const StudentLiveSessionList = () => {
  const { t } = useTranslation('student');

  return (
    <Container fluid className="student-live-session-list">
      <Row>
        <Col>
          <div className="page-header mb-4">
            <h2 className="page-title">
              {t('liveSessions.title', 'Live Study Sessions')}
            </h2>
            <p className="page-subtitle text-muted">
              {t('liveSessions.subtitle', 'Join live study sessions with your peers and instructors')}
            </p>
          </div>
        </Col>
      </Row>
      
      <Row>
        <Col>
          <LiveSessionList />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentLiveSessionList;