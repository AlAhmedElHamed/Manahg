import React from 'react';
import { Container } from 'react-bootstrap';
import SystemSettings from './SystemSettings';
import './AdminSystemSettings.css';

/**
 * AdminSystemSettings component
 * 
 * A wrapper component for the SystemSettings component that provides
 * admin-specific functionality and styling.
 * 
 * @component
 * @returns {JSX.Element} The rendered AdminSystemSettings component
 */
const AdminSystemSettings = () => {
  return (
    <Container fluid className="admin-system-settings-container">
      <div className="admin-system-settings-header">
        <h2>System Settings</h2>
        <p className="text-muted">
          Configure global system settings for your CourseFunnels platform
        </p>
      </div>
      <SystemSettings />
    </Container>
  );
};

export default AdminSystemSettings;
