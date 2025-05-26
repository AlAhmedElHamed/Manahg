import React, {useState, useCallback} from 'react';
import PropTypes from 'prop-types';
import RolePermissions from './RolePermissions';
import TeamCollaboration from './TeamCollaboration';
import UserManagement from './UserManagement';
import { FaUserShield, FaUsers, FaUserCog } from 'react-icons/fa';
import './EnterpriseUserManagement.css';

/**
 * EnterpriseUserManagement component
 * 
 * This component integrates RolePermissions, TeamCollaboration, and UserManagement
 * to provide a complete user management solution for enterprise customers.
 */
const EnterpriseUserManagement = ({ organizationId }) => {
  const [activeTab, setActiveTab] = useState('roles');
  const [lastUserUpdate, setLastUserUpdate] = useState(null);
  const [lastRoleUpdate, setLastRoleUpdate] = useState(null);
  
  // Handle user updates from child components
  const handleUserUpdate = (user, action) => {
    setLastUserUpdate({ user, action, timestamp: new Date() });
    // In a real app, we would sync this data with other components
  };
  
  // Handle role updates from child components
  const handleRoleUpdate = (role, action) => {
    setLastRoleUpdate({ role, action, timestamp: new Date() });
    // In a real app, we would sync this data with other components
  };
  
  return (
    <div className="enterprise-user-management">
      <div className="enterprise-tabs">
        <button 
          className={`tab-button ${activeTab === 'roles' ? 'active' : ''}`}
          onClick={() => setActiveTab('roles')}
        >
          <FaUserShield /> Role Management
        </button>
        <button 
          className={`tab-button ${activeTab === 'teams' ? 'active' : ''}`}
          onClick={() => setActiveTab('teams')}
        >
          <FaUsers /> Team Collaboration
        </button>
        <button 
          className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <FaUserCog /> User Management
        </button>
      </div>
      
      <div className="enterprise-content">
        {activeTab === 'roles' && (
          <RolePermissions 
            organizationId={organizationId}
            onPermissionUpdate={handleRoleUpdate}
          />
        )}
        
        {activeTab === 'teams' && (
          <TeamCollaboration 
            organizationId={organizationId}
            onUserUpdate={handleUserUpdate}
          />
        )}
        
        {activeTab === 'users' && (
          <UserManagement 
            organizationId={organizationId}
            onUserUpdate={handleUserUpdate}
            onRoleUpdate={handleRoleUpdate}
          />
        )}
      </div>
      
      {(lastUserUpdate || lastRoleUpdate) && (
        <div className="sync-status">
          {lastUserUpdate && (
            <div className="update-notification">
              User {lastUserUpdate.user.name} {lastUserUpdate.action} at {lastUserUpdate.timestamp.toLocaleTimeString()}
            </div>
          )}
          {lastRoleUpdate && (
            <div className="update-notification">
              Role {lastRoleUpdate.role.name} {lastRoleUpdate.action} at {lastRoleUpdate.timestamp.toLocaleTimeString()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// PropTypes validation
EnterpriseUserManagement.propTypes = {
  organizationId: PropTypes.string
};

// Default props
EnterpriseUserManagement.defaultProps = {
  organizationId: ''
};

export default EnterpriseUserManagement;
