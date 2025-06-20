import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import PortfolioManager from '../portfolio/PortfolioManager';
import './StudentDashboard.css';

/**
 * StudentPortfolioManager Component
 * 
 * Student-specific wrapper for the PortfolioManager component
 * Allows students to manage their portfolio and showcase their work
 */
const StudentPortfolioManager = () => {
  const { t } = useTranslation('student');

  return (
    <Container fluid className="student-portfolio-manager">
      <Row>
        <Col>
          <div className="page-header mb-4">
            <h2 className="page-title">
              {t('portfolio.title', 'My Portfolio')}
            </h2>
            <p className="page-subtitle text-muted">
              {t('portfolio.subtitle', 'Showcase your projects, assignments, and achievements in your personal portfolio')}
            </p>
          </div>
        </Col>
      </Row>
      
      <Row>
        <Col>
          <PortfolioManager />
        </Col>
      </Row>
    </Container>
  );
};

export default StudentPortfolioManager;