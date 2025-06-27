import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { FaCode } from 'react-icons/fa';

const ConditionForm = ({ node, onUpdate }) => {
  const { t } = useTranslation('courses');
  const [formData, setFormData] = useState({
    conditionType: 'default',
    value: '',
    label: '',
    description: ''
  });
  const [showCodeEditor, setShowCodeEditor] = useState(false);

  // Initialize form data from node
  useEffect(() => {
    if (node && node.data) {
      setFormData({
        conditionType: node.data.conditionType || 'default',
        value: node.data.value || '',
        label: node.data.label || '',
        description: node.data.description || ''
      });
      
      setShowCodeEditor(node.data.conditionType === 'custom');
    }
  }, [node]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Update node data in real-time
    onUpdate(node.id, { [name]: value });
  };

  const handleConditionTypeChange = (e) => {
    const conditionType = e.target.value;
    setFormData(prev => ({
      ...prev,
      conditionType,
      value: conditionType === 'custom' ? prev.value : '' // Reset value unless it's custom
    }));
    
    setShowCodeEditor(conditionType === 'custom');
    onUpdate(node.id, { conditionType });
  };

  const renderValueField = () => {
    switch (formData.conditionType) {
      case 'form_submitted':
        return (
          <div className="form-group">
            <label htmlFor="value">{t('funnels.formId')}</label>
            <input
              type="text"
              id="value"
              name="value"
              className="form-control"
              value={formData.value}
              onChange={handleChange}
              placeholder={t('funnels.enterFormId')}
            />
          </div>
        );
      
      case 'button_clicked':
        return (
          <div className="form-group">
            <label htmlFor="value">{t('funnels.buttonSelector')}</label>
            <input
              type="text"
              id="value"
              name="value"
              className="form-control"
              value={formData.value}
              onChange={handleChange}
              placeholder={t('funnels.enterCssSelector')}
            />
          </div>
        );
      
      case 'time_spent':
        return (
          <div className="form-group">
            <label htmlFor="value">{t('funnels.timeInSeconds')}</label>
            <div className="input-group">
              <input
                type="number"
                id="value"
                name="value"
                className="form-control"
                value={formData.value}
                onChange={handleChange}
                placeholder="30"
                min="1"
              />
              <div className="input-group-append">
                <span className="input-group-text">{t('funnels.seconds')}</span>
              </div>
            </div>
          </div>
        );
      
      case 'custom':
        return (
          <div className="form-group">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <label htmlFor="value">{t('funnels.customJavaScript')}</label>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowCodeEditor(!showCodeEditor)}
              >
                <FaCode />
              </button>
            </div>
            <textarea
              id="value"
              name="value"
              className="form-control code-editor"
              value={formData.value}
              onChange={handleChange}
              placeholder={t('funnels.enterCustomCondition')}
              rows={showCodeEditor ? 10 : 3}
            />
            <small className="text-muted">
              {t('funnels.customConditionHelp')}
            </small>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="condition-form">
      <div className="form-group">
        <label htmlFor="label">{t('funnels.conditionName')}</label>
        <input
          type="text"
          id="label"
          name="label"
          className="form-control"
          value={formData.label}
          onChange={handleChange}
          placeholder={t('funnels.enterConditionName')}
        />
      </div>

      <div className="form-group">
        <label htmlFor="conditionType">{t('funnels.conditionType')}</label>
        <select
          id="conditionType"
          name="conditionType"
          className="form-select"
          value={formData.conditionType}
          onChange={handleConditionTypeChange}
        >
          <option value="default">{t('funnels.conditionTypeDefault')}</option>
          <option value="form_submitted">{t('funnels.conditionTypeFormSubmitted')}</option>
          <option value="button_clicked">{t('funnels.conditionTypeButtonClicked')}</option>
          <option value="time_spent">{t('funnels.conditionTypeTimeSpent')}</option>
          <option value="custom">{t('funnels.conditionTypeCustom')}</option>
        </select>
      </div>

      {renderValueField()}

      <div className="form-group">
        <label htmlFor="description">{t('funnels.conditionDescription')}</label>
        <textarea
          id="description"
          name="description"
          className="form-control"
          value={formData.description}
          onChange={handleChange}
          placeholder={t('funnels.enterConditionDescription')}
          rows={3}
        />
      </div>

      <div className="condition-paths-info">
        <h4>{t('funnels.conditionPaths')}</h4>
        <div className="path-item true-path">
          <div className="path-indicator true"></div>
          <div className="path-label">{t('funnels.truePath')}</div>
          <div className="path-description">{t('funnels.truePathDescription')}</div>
        </div>
        <div className="path-item false-path">
          <div className="path-indicator false"></div>
          <div className="path-label">{t('funnels.falsePath')}</div>
          <div className="path-description">{t('funnels.falsePathDescription')}</div>
        </div>
      </div>
    </div>
  );
};

ConditionForm.propTypes = {
  node: PropTypes.object.isRequired,
  onUpdate: PropTypes.func.isRequired
};

export default ConditionForm;
