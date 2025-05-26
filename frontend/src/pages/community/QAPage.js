import React, { useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import QuestionList from '../../components/community/qa/QuestionList';
import QuestionDetail from '../../components/community/qa/QuestionDetail';
import './QAPage.css';

const QAPage = () => {
  return (
    <div className="qa-page">
      <Routes>
        <Route path="/" element={<QuestionList />} />
        <Route path="/:questionId" element={<QuestionDetail />} />
      </Routes>
    </div>
  );
};

export default QAPage;
