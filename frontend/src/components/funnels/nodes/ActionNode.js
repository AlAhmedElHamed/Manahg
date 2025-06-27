import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { FaEdit, FaTrash, FaCog, FaBolt, FaExternalLinkAlt, FaEnvelope, FaShoppingCart, FaPercent, FaCode } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import './NodeStyles.css';

const ActionNode = ({ data, isConnectable, selected }) => {
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  const [showActions, setShowActions] = useState(false);
  
  const getActionTypeText = (type) => {
    switch (type) {
      case 'redirect':
        return t('funnels.actionTypeRedirect', 'Redirect');
      case 'show_popup':
        return t('funnels.actionTypeShowPopup', 'Show Popup');
      case 'add_to_cart':
        return t('funnels.actionTypeAddToCart', 'Add to Cart');
      case 'apply_coupon':
        return t('funnels.actionTypeApplyCoupon', 'Apply Coupon');
      case 'send_email':
        return t('funnels.actionTypeSendEmail', 'Send Email');
      case 'custom_script':
        return t('funnels.actionTypeCustomScript', 'Custom Script');
      default:
        return type;
    }
  };
  
  const getActionIcon = (type) => {
    switch (type) {
      case 'redirect':
        return <FaExternalLinkAlt />;
      case 'show_popup':
        return <FaBolt />;
      case 'add_to_cart':
        return <FaShoppingCart />;
      case 'apply_coupon':
        return <FaPercent />;
      case 'send_email':
        return <FaEnvelope />;
      case 'custom_script':
        return <FaCode />;
      default:
        return <FaBolt />;
    }
  };
  
  const getActionDescription = () => {
    switch (data.actionType) {
      case 'redirect':
        return (
          <div className="action-description">
            <FaExternalLinkAlt className="action-icon" />
            <span className="action-text">{data.target || t('funnels.notSet', 'Not set')}</span>
          </div>
        );
      case 'show_popup':
        return (
          <div className="action-description">
            <span className="action-text">{data.popupName || data.popupId || t('funnels.notSet', 'Not set')}</span>
          </div>
        );
      case 'add_to_cart':
        return (
          <div className="action-description">
            <FaShoppingCart className="action-icon" />
            <span className="action-text">{data.productName || data.productId || t('funnels.notSet', 'Not set')}</span>
          </div>
        );
      case 'apply_coupon':
        return (
          <div className="action-description">
            <FaPercent className="action-icon" />
            <span className="action-text">{data.couponCode || t('funnels.notSet', 'Not set')}</span>
          </div>
        );
      case 'send_email':
        return (
          <div className="action-description">
            <FaEnvelope className="action-icon" />
            <span className="action-text">{data.emailTemplate || t('funnels.notSet', 'Not set')}</span>
          </div>
        );
      case 'custom_script':
        return (
          <div className="action-description">
            <FaCode className="action-icon" />
            <span className="action-text">{t('funnels.customScript', 'Custom Script')}</span>
          </div>
        );
      default:
        return (
          <div className="action-description">
            <span className="action-text">{t('funnels.configureAction', 'Configure this action')}</span>
          </div>
        );
    }
  };
  
  return (
    <div className={`action-node ${selected ? 'selected' : ''} ${data.actionType || 'default'}`}>
      {/* Target handle (input) */}
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        className="action-handle"
      />
      
      <div className="node-header">
        <div className="node-icon action">
          {getActionIcon(data.actionType)}
        </div>
        <h4>{getActionTypeText(data.actionType)}</h4>
        <div className="node-actions">
          <button 
            className="node-action-button"
            onClick={() => setShowActions(!showActions)}
            title={t('common.options', 'Options')}
          >
            <FaCog />
          </button>
        </div>
      </div>
      
      {showActions && (
        <div className="node-action-menu">
          <button className="action-button" onClick={data.onEdit} title={t('funnels.editAction', 'Edit Action')}>
            <FaEdit /> {t('funnels.editAction', 'Edit Action')}
          </button>
          <button className="action-button delete" onClick={data.onDelete} title={t('common.delete', 'Delete')}>
            <FaTrash /> {t('common.delete', 'Delete')}
          </button>
        </div>
      )}
      
      <div className="node-content">
        {getActionDescription()}
        
        {data.status && (
          <div className={`action-status ${data.status}`}>
            <span className="status-indicator"></span>
            <span className="status-text">
              {data.status === 'active' ? t('common.active', 'Active') : 
               data.status === 'inactive' ? t('common.inactive', 'Inactive') : 
               data.status === 'error' ? t('common.error', 'Error') : 
               data.status}
            </span>
          </div>
        )}
      </div>
      
      {/* Source handle (output) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        isConnectable={isConnectable}
        className="action-handle"
      />
    </div>
  );
};

export default ActionNode;
