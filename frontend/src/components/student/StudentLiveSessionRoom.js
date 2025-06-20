import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import LiveSessionRoom from '../studyGroups/LiveSessionRoom';
import './StudentDashboard.css';

/**
 * StudentLiveSessionRoom Component
 * 
 * Student-specific wrapper for the LiveSessionRoom component
 * Provides the interface for students to participate in live study sessions
 */
const StudentLiveSessionRoom = () => {
  const { t } = useTranslation('student');

  return (
    <Container fluid className="student-live-session-room p-0">
      <Row className="g-0">
        <Col>
          <LiveSessionRoom />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentLiveSessionRoom;