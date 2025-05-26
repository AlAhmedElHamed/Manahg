import React, {useState, useCallback} from 'react';
import { ROLES } from '../../../contexts/AccessControlContext';
import './RoleHierarchy.css';

/**
 * RoleHierarchy - Component to visualize and manage role hierarchy
 * 
 * @param {Object} props - Component props
 * @param {Function} props.onRoleSelect - Optional callback when a role is selected
 * @param {boolean} props.editable - Whether the hierarchy is editable (admin only)
 */
const RoleHierarchy = ({ onRoleSelect, editable = false }) => {
  const [selectedRole, setSelectedRole] = useState(null);
  
  // Sort roles by level for display
  const sortedRoles = Object.values(ROLES).sort((a, b) => b.level - a.level);
  
  // Handle role selection
  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    if (onRoleSelect) {
      onRoleSelect(role);
    }
  };
  
  return (
    <div className="role-hierarchy">
      <h3>Role Hierarchy</h3>
      
      <div className="hierarchy-visualization">
        {sortedRoles.map((role) => (
          <div 
            key={role.name}
            className={`role-level ${selectedRole?.name === role.name ? 'selected' : ''}`}
            style={{ 
              marginLeft: `${role.level * 20}px`,
              opacity: 1 - (0.15 * (sortedRoles.length - 1 - role.level))
            }}
            onClick={() => handleRoleSelect(role)}
          >
            <div className="role-badge">
              <span className="role-name">{role.name}</span>
              <span className="role-level-indicator">Level {role.level}</span>
            </div>
            <div className="role-description">{role.description}</div>
            
            {editable && (
              <div className="role-actions">
                <button className="edit-role-btn">Edit</button>
                {role.level !== 0 && role.level !== 5 && (
                  <button className="delete-role-btn">Delete</button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      
      {editable && (
        <div className="add-role-container">
          <button className="add-role-btn">Add Custom Role</button>
        </div>
      )}
      
      {selectedRole && (
        <div className="role-details">
          <h4>Role Details: {selectedRole.name}</h4>
          <p><strong>Level:</strong> {selectedRole.level}</p>
          <p><strong>Description:</strong> {selectedRole.description}</p>
          
          <div className="permissions-inheritance">
            <h5>Inherits permissions from:</h5>
            <ul>
              {sortedRoles
                .filter(r => r.level < selectedRole.level)
                .map(role => (
                  <li key={role.name}>{role.name}</li>
                ))
              }
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleHierarchy;
