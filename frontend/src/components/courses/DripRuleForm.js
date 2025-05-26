import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import './DripRuleForm.css';

/**
 * Drip Rule Form Component
 * 
 * Form for creating and editing content drip rules with various release options.
 */
const DripRuleForm = ({
  courseData,
  rule = null,
  defaultReleaseType = 'enrollment',
  onSubmit,
  onCancel,
  isEditing = false
}) => {
  const [formData, setFormData] = useState({
    contentType: 'module',
    contentId: '',
    releaseType: defaultReleaseType,
    releaseDate: new Date().toISOString().split('T')[0],
    daysAfter: 7,
    dayOfWeek: 1, // Monday
    previousContent: {
      contentType: 'module',
      contentId: ''
    },
    requiredCompletion: {
      contentType: 'module',
      contentId: '',
      minimumScore: 80
    },
    releaseTime: '09:00',
    useStudentTimezone: false,
    sendNotification: true,
    notificationMessage: '',
    active: true,
    overrideGlobalSettings: false
  });

  // Initialize form with existing rule data if editing
  useEffect(() => {
    if (rule) {
      setFormData({
        ...formData,
        ...rule,
        releaseDate: rule.releaseDate ? new Date(rule.releaseDate).toISOString().split('T')[0] : formData.releaseDate
      });
    }
  }, [rule]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
    } else if (name.includes('.')) {
      // Handle nested properties
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Get content name from courseData
    let contentName = '';
    
    if (formData.contentType === 'module') {
      const module = courseData.modules.find(m => m._id === formData.contentId);
      contentName = module ? module.title : '';
    } else if (formData.contentType === 'lesson') {
      const lesson = courseData.lessons.find(l => l._id === formData.contentId);
      contentName = lesson ? lesson.title : '';
    }
    
    // Prepare the rule data
    const ruleData = {
      ...formData,
      contentName
    };
    
    onSubmit(ruleData);
  };

  return (
    <div className="drip-rule-form">
      <h3>{isEditing ? 'Edit Rule' : 'Add New Rule'}</h3>
      
      <form onSubmit={handleSubmit}>
        {/* Content Selection */}
        <div className="form-section">
          <h4>Content Selection</h4>
          
          <div className="form-group">
            <label htmlFor="contentType">Content Type</label>
            <select
              id="contentType"
              name="contentType"
              value={formData.contentType}
              onChange={handleChange}
              required
            >
              <option value="module">Module</option>
              <option value="lesson">Lesson</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="contentId">Select {formData.contentType === 'module' ? 'Module' : 'Lesson'}</label>
            <select
              id="contentId"
              name="contentId"
              value={formData.contentId}
              onChange={handleChange}
              required
            >
              <option value="">-- Select {formData.contentType === 'module' ? 'Module' : 'Lesson'} --</option>
              
              {formData.contentType === 'module' && courseData?.modules?.map(module => (
                <option key={module._id} value={module._id}>
                  {module.title}
                </option>
              ))}
              
              {formData.contentType === 'lesson' && courseData?.lessons?.map(lesson => (
                <option key={lesson._id} value={lesson._id}>
                  {lesson.title} {lesson.moduleName ? `(${lesson.moduleName})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {/* Release Schedule */}
        <div className="form-section">
          <h4>Release Schedule</h4>
          
          <div className="form-group">
            <label htmlFor="releaseType">Release Type</label>
            <select
              id="releaseType"
              name="releaseType"
              value={formData.releaseType}
              onChange={handleChange}
              required
            >
              <option value="enrollment">Based on Enrollment Date</option>
              <option value="fixed-date">Fixed Date</option>
              <option value="sequential">Sequential (After Previous Content)</option>
              <option value="day-of-week">Specific Day of Week</option>
              <option value="completion">After Completing Other Content</option>
            </select>
          </div>
          
          {/* Conditional fields based on release type */}
          {formData.releaseType === 'enrollment' && (
            <div className="form-group">
              <label htmlFor="daysAfter">Days After Enrollment</label>
              <input
                type="number"
                id="daysAfter"
                name="daysAfter"
                min="0"
                value={formData.daysAfter}
                onChange={handleChange}
                required
              />
            </div>
          )}
          
          {formData.releaseType === 'fixed-date' && (
            <div className="form-group">
              <label htmlFor="releaseDate">Release Date</label>
              <input
                type="date"
                id="releaseDate"
                name="releaseDate"
                value={formData.releaseDate}
                onChange={handleChange}
                required
              />
            </div>
          )}
          
          {formData.releaseType === 'sequential' && (
            <>
              <div className="form-group">
                <label htmlFor="previousContent.contentType">Previous Content Type</label>
                <select
                  id="previousContent.contentType"
                  name="previousContent.contentType"
                  value={formData.previousContent.contentType}
                  onChange={handleChange}
                  required
                >
                  <option value="module">Module</option>
                  <option value="lesson">Lesson</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="previousContent.contentId">Previous Content</label>
                <select
                  id="previousContent.contentId"
                  name="previousContent.contentId"
                  value={formData.previousContent.contentId}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select Previous Content --</option>
                  
                  {formData.previousContent.contentType === 'module' && courseData?.modules?.map(module => (
                    <option key={module._id} value={module._id}>
                      {module.title}
                    </option>
                  ))}
                  
                  {formData.previousContent.contentType === 'lesson' && courseData?.lessons?.map(lesson => (
                    <option key={lesson._id} value={lesson._id}>
                      {lesson.title} {lesson.moduleName ? `(${lesson.moduleName})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="daysAfter">Days After Completion</label>
                <input
                  type="number"
                  id="daysAfter"
                  name="daysAfter"
                  min="0"
                  value={formData.daysAfter}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}
          
          {formData.releaseType === 'day-of-week' && (
            <div className="form-group">
              <label htmlFor="dayOfWeek">Day of Week</label>
              <select
                id="dayOfWeek"
                name="dayOfWeek"
                value={formData.dayOfWeek}
                onChange={handleChange}
                required
              >
                <option value="0">Sunday</option>
                <option value="1">Monday</option>
                <option value="2">Tuesday</option>
                <option value="3">Wednesday</option>
                <option value="4">Thursday</option>
                <option value="5">Friday</option>
                <option value="6">Saturday</option>
              </select>
            </div>
          )}
          
          {formData.releaseType === 'completion' && (
            <>
              <div className="form-group">
                <label htmlFor="requiredCompletion.contentType">Required Completion Type</label>
                <select
                  id="requiredCompletion.contentType"
                  name="requiredCompletion.contentType"
                  value={formData.requiredCompletion.contentType}
                  onChange={handleChange}
                  required
                >
                  <option value="module">Module</option>
                  <option value="lesson">Lesson</option>
                  <option value="quiz">Quiz</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="requiredCompletion.contentId">Required Content</label>
                <select
                  id="requiredCompletion.contentId"
                  name="requiredCompletion.contentId"
                  value={formData.requiredCompletion.contentId}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select Required Content --</option>
                  
                  {formData.requiredCompletion.contentType === 'module' && courseData?.modules?.map(module => (
                    <option key={module._id} value={module._id}>
                      {module.title}
                    </option>
                  ))}
                  
                  {formData.requiredCompletion.contentType === 'lesson' && courseData?.lessons?.map(lesson => (
                    <option key={lesson._id} value={lesson._id}>
                      {lesson.title} {lesson.moduleName ? `(${lesson.moduleName})` : ''}
                    </option>
                  ))}
                  
                  {formData.requiredCompletion.contentType === 'quiz' && courseData?.quizzes?.map(quiz => (
                    <option key={quiz._id} value={quiz._id}>
                      {quiz.title}
                    </option>
                  ))}
                </select>
              </div>
              
              {formData.requiredCompletion.contentType === 'quiz' && (
                <div className="form-group">
                  <label htmlFor="requiredCompletion.minimumScore">Minimum Score (%)</label>
                  <input
                    type="number"
                    id="requiredCompletion.minimumScore"
                    name="requiredCompletion.minimumScore"
                    min="0"
                    max="100"
                    value={formData.requiredCompletion.minimumScore}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}
            </>
          )}
          
          {/* Release Time (for all types) */}
          <div className="form-group">
            <label htmlFor="releaseTime">Release Time</label>
            <input
              type="time"
              id="releaseTime"
              name="releaseTime"
              value={formData.releaseTime}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="useStudentTimezone">Use Student's Timezone</label>
            <div className="toggle-switch">
              <input
                type="checkbox"
                id="useStudentTimezone"
                name="useStudentTimezone"
                checked={formData.useStudentTimezone}
                onChange={handleChange}
              />
              <span className="toggle-slider"></span>
            </div>
          </div>
        </div>
        
        {/* Notification Settings */}
        <div className="form-section">
          <h4>Notification Settings</h4>
          
          <div className="form-group">
            <label htmlFor="sendNotification">Send Notification</label>
            <div className="toggle-switch">
              <input
                type="checkbox"
                id="sendNotification"
                name="sendNotification"
                checked={formData.sendNotification}
                onChange={handleChange}
              />
              <span className="toggle-slider"></span>
            </div>
          </div>
          
          {formData.sendNotification && (
            <div className="form-group">
              <label htmlFor="notificationMessage">Custom Notification Message (Optional)</label>
              <textarea
                id="notificationMessage"
                name="notificationMessage"
                value={formData.notificationMessage}
                onChange={handleChange}
                placeholder="Leave blank to use default template"
                rows="3"
              ></textarea>
            </div>
          )}
        </div>
        
        {/* Advanced Settings */}
        <div className="form-section">
          <h4>Advanced Settings</h4>
          
          <div className="form-group">
            <label htmlFor="active">Rule Active</label>
            <div className="toggle-switch">
              <input
                type="checkbox"
                id="active"
                name="active"
                checked={formData.active}
                onChange={handleChange}
              />
              <span className="toggle-slider"></span>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="overrideGlobalSettings">Override Global Settings</label>
            <div className="toggle-switch">
              <input
                type="checkbox"
                id="overrideGlobalSettings"
                name="overrideGlobalSettings"
                checked={formData.overrideGlobalSettings}
                onChange={handleChange}
              />
              <span className="toggle-slider"></span>
            </div>
          </div>
        </div>
        
        {/* Form Actions */}
        <div className="form-actions">
          <button type="button" className="cancel-button" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="submit-button">
            {isEditing ? 'Update Rule' : 'Add Rule'}
          </button>
        </div>
      </form>
    </div>
  );
};

DripRuleForm.propTypes = {
  courseData: PropTypes.object.isRequired,
  rule: PropTypes.object,
  defaultReleaseType: PropTypes.string,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  isEditing: PropTypes.bool
};

export default DripRuleForm;
