import React from 'react';
import { Outlet } from 'react-router-dom';
import SchoolSidebar from './SchoolSidebar';
import SchoolHeader from './SchoolHeader';
import './SchoolLayout.css';

const SchoolLayout = () => {
  return (
    <div className="school-layout">
      <SchoolSidebar />
      <div className="main-content">
        <SchoolHeader />
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SchoolLayout;
