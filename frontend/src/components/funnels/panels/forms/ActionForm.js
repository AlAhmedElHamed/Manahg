import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { FaCode, FaExternalLinkAlt } from 'react-icons/fa';

const ActionForm = ({ node, onUpdate }) => {
  const { t } = useTranslation('courses');
  const [formData, setFormData] = useState({
    actionType: 'redirect',
    target: '',
    label: '',
    status: 'inactive',
    delay: 0,
    customScript: ''
  });
  const [showCodeEditor, setShowCodeEditor] = useState(false);

  // Initialize form data from node
  useEffect(() => {
    if (node && node.data) {
      setFormData({
        actionType: node.data.actionType || 'redirect',
        target: node.data.target || '',
        label: node.data.label || '',
        status: node.data.status || 'inactive',
        delay: node.data.delay || 0,
        customScript: node.data.customScript || ''
      });
      
      setShowCodeEditor(node.data.actionType === 'custom_script');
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

  const handleActionTypeChange = (e) => {
    const actionType = e.target.value;
    setFormData(prev => ({
      ...prev,
      actionType,
      // Reset target if switching to/from custom script
      target: actionType === 'custom_script' ? '' : prev.target,
      customScript: actionType !== 'custom_script' ? '' : prev.customScript
    }));
    
    setShowCodeEditor(actionType === 'custom_script');
    onUpdate(node.id, { actionType });
  };

  const handleStatusChange = (e) => {
    const status = e.target.value;
    setFormData(prev => ({
      ...prev,
      status
    }));
    onUpdate(node.id, { status });
  };

  const renderActionFields = () => {
    switch (formData.actionType) {
      case 'redirect':
        return (
          <div className="form-group">
            <label htmlFor="target">{t('funnels.redirectUrl')}</label>
            <div className="input-group">
              <input
                type="text"
                id="target"
                name="target"
                className="form-control"
                value={formData.target}
                onChange={handleChange}
                placeholder="https://example.com"
              />
              {formData.target && (
                <div className="input-group-append">
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={() => window.open(formData.target, '_blank')}
                    title={t('funnels.openLink')}
                  >
                    <FaExternalLinkAlt />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'show_popup':
        return (
          <div className="form-group">
            <label htmlFor="target">{t('funnels.popupId')}</label>
            <input
              type="text"
              id="target"
              name="target"
              className="form-control"
              value={formData.target}
              onChange={handleChange}
              placeholder={t('funnels.enterPopupId')}
            />
          </div>
        );
      
      case 'add_to_cart':
        return (
          <div className="form-group">
            <label htmlFor="target">{t('funnels.productId')}</label>
            <input
              type="text"
              id="target"
              name="target"
              className="form-control"
              value={formData.target}
              onChange={handleChange}
              placeholder={t('funnels.enterProductId')}
            />
          </div>
        );
      
      case 'apply_coupon':
        return (
          <div className="form-group">
            <label htmlFor="target">{t('funnels.couponCode')}</label>
            <input
              type="text"
              id="target"
              name="target"
              className="form-control"
              value={formData.target}
              onChange={handleChange}
              placeholder={t('funnels.enterCouponCode')}
            />
          </div>
        );
      
      case 'send_email':
        return (
          <div className="form-group">
            <label htmlFor="target">{t('funnels.emailTemplateId')}</label>
            <input
              type="text"
              id="target"
              name="target"
              className="form-control"
              value={formData.target}
              onChange={handleChange}
              placeholder={t('funnels.enterEmailTemplateId')}
            />
          </div>
        );
      
      case 'custom_script':
        return (
          <div className="form-group">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <label htmlFor="customScript">{t('funnels.customJavaScript')}</label>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowCodeEditor(!showCodeEditor)}
              >
                <FaCode />
              </button>
            </div>
            <textarea
              id="customScript"
              name="customScript"
              className="form-control code-editor"
              value={formData.customScript}
              onChange={handleChange}
              placeholder={t('funnels.enterCustomScript')}
              rows={showCodeEditor ? 10 : 3}
            />
            <small className="text-muted">
              {t('funnels.customScriptHelp')}
            </small>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="action-form">
      <div className="form-group">
        <label htmlFor="label">{t('funnels.actionName')}</label>
        <input
          type="text"
          id="label"
          name="label"
          className="form-control"
          value={formData.label}
          onChange={handleChange}
          placeholder={t('funnels.enterActionName')}
        />
      </div>

      <div className="form-group">
        <label htmlFor="actionType">{t('funnels.actionType')}</label>
        <select
          id="actionType"
          name="actionType"
          className="form-select"
          value={formData.actionType}
          onChange={handleActionTypeChange}
        >
          <option value="redirect">{t('funnels.actionTypeRedirect')}</option>
          <option value="show_popup">{t('funnels.actionTypeShowPopup')}</option>
          <option value="add_to_cart">{t('funnels.actionTypeAddToCart')}</option>
          <option value="apply_coupon">{t('funnels.actionTypeApplyCoupon')}</option>
          <option value="send_email">{t('funnels.actionTypeSendEmail')}</option>
          <option value="custom_script">{t('funnels.actionTypeCustomScript')}</option>
        </select>
      </div>

      {renderActionFields()}

      <div className="form-group">
        <label htmlFor="status">{t('funnels.actionStatus')}</label>
        <select
          id="status"
          name="status"
          className="form-select"
          value={formData.status}
          onChange={handleStatusChange}
        >
          <option value="active">{t('funnels.statusActive')}</option>
          <option value="inactive">{t('funnels.statusInactive')}</option>
          <option value="error">{t('funnels.statusError')}</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="delay">{t('funnels.actionDelay')}</label>
        <div className="input-group">
          <input
            type="number"
            id="delay"
            name="delay"
            className="form-control"
            value={formData.delay}
            onChange={handleChange}
            placeholder="0"
            min="0"
          />
          <div className="input-group-append">
            <span className="input-group-text">{t('funnels.milliseconds')}</span>
          </div>
        </div>
        <small className="text-muted">
          {t('funnels.actionDelayHelp')}
        </small>
      </div>
    </div>
  );
};

ActionForm.propTypes = {
  node: PropTypes.object.isRequired,
  onUpdate: PropTypes.func.isRequired
};

export default ActionForm;
