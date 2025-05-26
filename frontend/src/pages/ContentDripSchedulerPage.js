import React from 'react';
import { Helmet } from 'react-helmet-async';
import ContentDripScheduler from '../components/courses/ContentDripScheduler';
import { Card, Container } from 'react-bootstrap';

/**
 * Content Drip Scheduler Page
 * 
 * This page provides instructors with tools to manage content dripping schedules
 * for their courses, allowing them to control when content becomes available to students.
 */
const ContentDripSchedulerPage = () => {
  return (
    <>
      <Helmet>
        <title>Content Drip Scheduler | CourseFunnels</title>
        <meta name="description" content="Manage when your course content becomes available to students with flexible scheduling options." />
      </Helmet>
      
      <Container fluid className="p-0">
        <Card className="shadow-sm border-0 mb-4">
          <Card.Body className="p-0">
            <ContentDripScheduler />
          </Card.Body>
        </Card>
      </Container>
    </>
  );
};

export default ContentDripSchedulerPage;
