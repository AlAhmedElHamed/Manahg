import React, { useState } from 'react';
import PropTypes from 'prop-types';
import './DripRuleList.css';

/**
 * Drip Rule List Component
 * 
 * Displays a list of content drip rules with options to edit and delete.
 */
const DripRuleList = ({ rules, courseData, onEdit, onDelete }) => {
  const [expandedRule, setExpandedRule] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Get content name from course data
  const getContentName = (rule) => {
    if (rule.contentName) return rule.contentName;
    
    if (rule.contentType === 'module') {
      const module = courseData?.modules?.find(m => m._id === rule.contentId);
      return module ? module.title : 'Unknown Module';
    } else if (rule.contentType === 'lesson') {
      const lesson = courseData?.lessons?.find(l => l._id === rule.contentId);
      return lesson ? lesson.title : 'Unknown Lesson';
    }
    
    return 'Unknown Content';
  };

  // Get previous content name
  const getPreviousContentName = (rule) => {
    if (!rule.previousContent || !rule.previousContent.contentId) {
      return 'None';
    }
    
    if (rule.previousContent.contentType === 'module') {
      const module = courseData?.modules?.find(m => m._id === rule.previousContent.contentId);
      return module ? module.title : 'Unknown Module';
    } else if (rule.previousContent.contentType === 'lesson') {
      const lesson = courseData?.lessons?.find(l => l._id === rule.previousContent.contentId);
      return lesson ? lesson.title : 'Unknown Lesson';
    }
    
    return 'Unknown Content';
  };

  // Get required completion content name
  const getRequiredCompletionName = (rule) => {
    if (!rule.requiredCompletion || !rule.requiredCompletion.contentId) {
      return 'None';
    }
    
    if (rule.requiredCompletion.contentType === 'module') {
      const module = courseData?.modules?.find(m => m._id === rule.requiredCompletion.contentId);
      return module ? module.title : 'Unknown Module';
    } else if (rule.requiredCompletion.contentType === 'lesson') {
      const lesson = courseData?.lessons?.find(l => l._id === rule.requiredCompletion.contentId);
      return lesson ? lesson.title : 'Unknown Lesson';
    } else if (rule.requiredCompletion.contentType === 'quiz') {
      const quiz = courseData?.quizzes?.find(q => q._id === rule.requiredCompletion.contentId);
      return quiz ? quiz.title : 'Unknown Quiz';
    }
    
    return 'Unknown Content';
  };

  // Format release type for display
  const formatReleaseType = (rule) => {
    switch (rule.releaseType) {
      case 'enrollment':
        return `${rule.daysAfter} days after enrollment`;
      
      case 'fixed-date':
        return `On ${new Date(rule.releaseDate).toLocaleDateString()} at ${rule.releaseTime}`;
      
      case 'sequential':
        return `${rule.daysAfter} days after completing ${getPreviousContentName(rule)}`;
      
      case 'day-of-week':
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return `Every ${days[rule.dayOfWeek]} at ${rule.releaseTime}`;
      
      case 'completion':
        let text = `After completing ${getRequiredCompletionName(rule)}`;
        if (rule.requiredCompletion.contentType === 'quiz' && rule.requiredCompletion.minimumScore) {
          text += ` with at least ${rule.requiredCompletion.minimumScore}% score`;
        }
        return text;
      
      default:
        return 'Unknown release type';
    }
  };

  // Handle delete confirmation
  const handleDeleteClick = (ruleId) => {
    if (confirmDelete === ruleId) {
      onDelete(ruleId);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(ruleId);
    }
  };

  // Render empty state
  if (!rules || rules.length === 0) {
    return (
      <div className="drip-rule-list empty">
        <p className="empty-message">No content drip rules have been created yet.</p>
      </div>
    );
  }

  return (
    <div className="drip-rule-list">
      <table className="rules-table">
        <thead>
          <tr>
            <th className="content-col">Content</th>
            <th className="release-col">Release Schedule</th>
            <th className="status-col">Status</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rules.map(rule => (
            <React.Fragment key={rule._id}>
              <tr className={`rule-row ${!rule.active ? 'inactive' : ''}`}>
                <td className="content-col">
                  <div className="content-type-badge">
                    {rule.contentType === 'module' ? 'Module' : 'Lesson'}
                  </div>
                  <div className="content-name">{getContentName(rule)}</div>
                </td>
                <td className="release-col">
                  <div className="release-type">{formatReleaseType(rule)}</div>
                </td>
                <td className="status-col">
                  <div className={`status-badge ${rule.active ? 'active' : 'inactive'}`}>
                    {rule.active ? 'Active' : 'Inactive'}
                  </div>
                </td>
                <td className="actions-col">
                  <button
                    className="details-button"
                    onClick={() => setExpandedRule(expandedRule === rule._id ? null : rule._id)}
                    title={expandedRule === rule._id ? 'Hide details' : 'Show details'}
                  >
                    {expandedRule === rule._id ? 'Hide' : 'Details'}
                  </button>
                  <button
                    className="edit-button"
                    onClick={() => onEdit(rule)}
                    title="Edit rule"
                  >
                    Edit
                  </button>
                  <button
                    className={`delete-button ${confirmDelete === rule._id ? 'confirm' : ''}`}
                    onClick={() => handleDeleteClick(rule._id)}
                    title={confirmDelete === rule._id ? 'Confirm delete' : 'Delete rule'}
                  >
                    {confirmDelete === rule._id ? 'Confirm' : 'Delete'}
                  </button>
                </td>
              </tr>
              
              {expandedRule === rule._id && (
                <tr className="details-row">
                  <td colSpan="4">
                    <div className="rule-details">
                      <div className="details-section">
                        <h4>Release Details</h4>
                        <div className="details-grid">
                          <div className="detail-item">
                            <span className="detail-label">Release Type:</span>
                            <span className="detail-value">{rule.releaseType}</span>
                          </div>
                          
                          {rule.releaseType === 'enrollment' && (
                            <div className="detail-item">
                              <span className="detail-label">Days After Enrollment:</span>
                              <span className="detail-value">{rule.daysAfter}</span>
                            </div>
                          )}
                          
                          {rule.releaseType === 'fixed-date' && (
                            <div className="detail-item">
                              <span className="detail-label">Release Date:</span>
                              <span className="detail-value">
                                {new Date(rule.releaseDate).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                          
                          {rule.releaseType === 'sequential' && (
                            <>
                              <div className="detail-item">
                                <span className="detail-label">Previous Content:</span>
                                <span className="detail-value">{getPreviousContentName(rule)}</span>
                              </div>
                              <div className="detail-item">
                                <span className="detail-label">Days After Completion:</span>
                                <span className="detail-value">{rule.daysAfter}</span>
                              </div>
                            </>
                          )}
                          
                          {rule.releaseType === 'day-of-week' && (
                            <div className="detail-item">
                              <span className="detail-label">Day of Week:</span>
                              <span className="detail-value">
                                {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][rule.dayOfWeek]}
                              </span>
                            </div>
                          )}
                          
                          {rule.releaseType === 'completion' && (
                            <>
                              <div className="detail-item">
                                <span className="detail-label">Required Completion:</span>
                                <span className="detail-value">{getRequiredCompletionName(rule)}</span>
                              </div>
                              {rule.requiredCompletion.contentType === 'quiz' && (
                                <div className="detail-item">
                                  <span className="detail-label">Minimum Score:</span>
                                  <span className="detail-value">{rule.requiredCompletion.minimumScore}%</span>
                                </div>
                              )}
                            </>
                          )}
                          
                          <div className="detail-item">
                            <span className="detail-label">Release Time:</span>
                            <span className="detail-value">{rule.releaseTime}</span>
                          </div>
                          
                          <div className="detail-item">
                            <span className="detail-label">Use Student Timezone:</span>
                            <span className="detail-value">{rule.useStudentTimezone ? 'Yes' : 'No'}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="details-section">
                        <h4>Notification Settings</h4>
                        <div className="details-grid">
                          <div className="detail-item">
                            <span className="detail-label">Send Notification:</span>
                            <span className="detail-value">{rule.sendNotification ? 'Yes' : 'No'}</span>
                          </div>
                          
                          {rule.sendNotification && rule.notificationMessage && (
                            <div className="detail-item full-width">
                              <span className="detail-label">Custom Message:</span>
                              <span className="detail-value message">{rule.notificationMessage}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="details-section">
                        <h4>Advanced Settings</h4>
                        <div className="details-grid">
                          <div className="detail-item">
                            <span className="detail-label">Override Global Settings:</span>
                            <span className="detail-value">{rule.overrideGlobalSettings ? 'Yes' : 'No'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

DripRuleList.propTypes = {
  rules: PropTypes.array.isRequired,
  courseData: PropTypes.object.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default DripRuleList;
