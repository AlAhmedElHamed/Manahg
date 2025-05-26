import React, { useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import ForumList from '../../components/community/forums/ForumList';
import ForumDetail from '../../components/community/forums/ForumDetail';
import TopicDetail from '../../components/community/forums/TopicDetail';
import './ForumPage.css';

const ForumPage = () => {
  return (
    <Container className="forum-page">
      <Routes>
        <Route path="/" element={<ForumList />} />
        <Route path="/:forumId" element={<ForumDetail />} />
        <Route path="/:forumId/topics/:topicId" element={<TopicDetail />} />
        <Route path="*" element={<Navigate to="/community/forums" />} />
      </Routes>
    </Container>
  );
};

export default ForumPage;
