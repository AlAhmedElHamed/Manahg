import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import DiscussionDetail from '../studyGroups/DiscussionDetail';
import './StudentDashboard.css';

/**
 * StudentStudyGroupDiscussionDetail Component
 * 
 * Student-specific wrapper for the DiscussionDetail component
 * Displays detailed view of study group discussions for students
 */
const StudentStudyGroupDiscussionDetail = () => {
  const { t } = useTranslation('student');

  return (
    <Container fluid className="student-study-group-discussion-detail">
      <Row>
        <Col>
          <div className="page-header mb-4">
            <h2 className="page-title">
              {t('discussions.title', 'Discussion Details')}
            </h2>
            <p className="page-subtitle text-muted">
              {t('discussions.subtitle', 'Participate in study group discussions and collaborate with your peers')}
            </p>
          </div>
        </Col>
      </Row>
      
      <Row>
        <Col>
          <DiscussionDetail />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentStudyGroupDiscussionDetail;