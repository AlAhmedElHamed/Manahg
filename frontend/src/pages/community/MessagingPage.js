import React, { useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import MessageList from '../../components/community/messaging/MessageList';
import MessageDetail from '../../components/community/messaging/MessageDetail';
import './MessagingPage.css';

const MessagingPage = () => {
  return (
    <Container className="messaging-page">
      <Routes>
        <Route path="/" element={<MessageList />} />
        <Route path="/:conversationId" element={<MessageDetail />} />
        <Route path="*" element={<Navigate to="/community/messages" />} />
      </Routes>
    </Container>
  );
};

export default MessagingPage;
