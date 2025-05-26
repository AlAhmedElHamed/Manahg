import React, { useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import GroupList from '../../components/community/groups/GroupList';
import GroupDetail from '../../components/community/groups/GroupDetail';
import './GroupsPage.css';

const GroupsPage = () => {
  return (
    <div className="groups-page">
      <Routes>
        <Route path="/" element={<GroupList />} />
        <Route path="/:groupId" element={<GroupDetail />} />
      </Routes>
    </div>
  );
};

export default GroupsPage;
