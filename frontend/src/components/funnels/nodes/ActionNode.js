import React, {useState, useCallback} from 'react';
import { Handle, Position } from 'reactflow';
import { FaEdit, FaTrash, FaCog } from 'react-icons/fa';
import { useTranslation } from '../../../hooks/useTranslation';
import { useLanguage } from '../../../context/LanguageContext';
import './NodeStyles.css';

const ActionNode = ({ data, isConnectable }) => {
  const { t } = useTranslation();
  const { direction } = useLanguage();
  const [showActions, setShowActions] = useState(false);
  
  const getActionTypeText = (type) => {
    switch (type) {
      case 'redirect':
        return t('funnels.actionTypeRedirect');
      case 'show_popup':
        return t('funnels.actionTypeShowPopup');
      case 'add_to_cart':
        return t('funnels.actionTypeAddToCart');
      case 'apply_coupon':
        return t('funnels.actionTypeApplyCoupon');
      case 'send_email':
        return t('funnels.actionTypeSendEmail');
      case 'custom_script':
        return t('funnels.actionTypeCustomScript');
      default:
        return type;
    }
  };
  
  return (
    <div className="action-node">
      {/* Source handle (output) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        isConnectable={isConnectable}
        className="action-handle"
      />
      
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
          <div className="icon-circle action">
            <i className="fas fa-bolt"></i>
          </div>
        </div>
        <h4>{getActionTypeText(data.actionType)}</h4>
        <div className="node-actions">
          <button 
            className="node-action-button"
            onClick={() => setShowActions(!showActions)}
          >
            <FaCog />
          </button>
        </div>
      </div>
      
      {showActions && (
        <div className="node-action-menu">
          <button className="action-button" onClick={data.onEdit}>
            <FaEdit /> {t('funnels.editAction')}
          </button>
          <button className="action-button delete" onClick={data.onDelete}>
            <FaTrash /> {t('common.delete')}
          </button>
        </div>
      )}
      
      <div className="node-content">
        {data.target && (
          <div className="action-target">
            <span className="action-label">{t('funnels.target')}:</span>
            <span className="action-value">{data.target}</span>
          </div>
        )}
        {data.actionType === 'redirect' ? (
          <div className="action-description">
            <span>Redirect to: {data.target || 'Not set'}</span>
          </div>
        ) : data.actionType === 'show_popup' ? (
          <div className="action-description">
            <span>Show popup: {data.popupId || 'Not set'}</span>
          </div>
        ) : data.actionType === 'add_to_cart' ? (
          <div className="action-description">
            <span>Add product: {data.productId || 'Not set'}</span>
          </div>
        ) : data.actionType === 'apply_coupon' ? (
          <div className="action-description">
            <span>Apply coupon: {data.couponCode || 'Not set'}</span>
          </div>
        ) : data.actionType === 'send_email' ? (
          <div className="action-description">
            <span>Send template: {data.emailTemplate || 'Not set'}</span>
          </div>
        ) : data.actionType === 'custom_script' ? (
          <div className="action-description">
            <span>Run custom script</span>
          </div>
        ) : (
          <div className="action-description">
            <span>Configure action</span>
          </div>
        )}
      </div>
      
      <div className="node-actions">
        <button 
          className="node-action-btn edit"
          onClick={data.onEdit}
          title={t('funnels.editAction')}
        >
          <FaEdit />
        </button>
        <button 
          className="node-action-btn delete"
          onClick={data.onDelete}
          title={t('common.delete')}
        >
          <FaTrash />
        </button>
      </div>
    </div>
  );
};

export default ActionNode;
