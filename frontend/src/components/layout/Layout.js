import React, {useState, useCallback} from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import './Layout.css';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className={`layout ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      <div className="layout-content">
        <Navbar toggleSidebar={toggleSidebar} id="navigation" />
        <main className="main-content" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
