import React, { useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import ContentList from '../../components/community/sharing/ContentList';
import ContentDetail from '../../components/community/sharing/ContentDetail';
import './SharingPage.css';

const SharingPage = () => {
  return (
    <div className="sharing-page">
      <Routes>
        <Route path="/" element={<ContentList />} />
        <Route path="/:contentId" element={<ContentDetail />} />
      </Routes>
    </div>
  );
};

export default SharingPage;
