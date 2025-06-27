import React from 'react';
import { Handle, Position } from 'reactflow';
import { FaEdit, FaTrash, FaCodeBranch, FaCheck, FaTimes } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import './NodeStyles.css';

const ConditionNode = ({ data, isConnectable, selected }) => {
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  
  const getConditionTypeText = (type) => {
    switch (type) {
      case 'form_submitted':
        return t('funnels.conditionTypeFormSubmitted', 'Form Submitted');
      case 'button_clicked':
        return t('funnels.conditionTypeButtonClicked', 'Button Clicked');
      case 'time_spent':
        return t('funnels.conditionTypeTimeSpent', 'Time Spent');
      case 'custom':
        return t('funnels.conditionTypeCustom', 'Custom Logic');
      default:
        return t('funnels.conditionTypeDefault', 'Default');
    }
  };
  
  const getConditionIcon = (type) => {
    switch (type) {
      case 'form_submitted':
        return '📝';
      case 'button_clicked':
        return '🖱️';
      case 'time_spent':
        return '⏱️';
      case 'custom':
        return '🧩';
      default:
        return '🔀';
    }
  };
  
  return (
    <div className={`condition-node ${selected ? 'selected' : ''}`}>
      <Handle
        type="target"
        position={Position.Top}
        className="condition-handle"
        isConnectable={isConnectable}
      />
      
      <div className="node-header">
        <div className="node-icon condition">
          <FaCodeBranch />
        </div>
        <h4>{t('funnels.conditionNode', 'Condition')}</h4>
      </div>
      
      <div className="node-content">
        <div className="condition-badge">
          <span className="condition-icon">{getConditionIcon(data.conditionType)}</span>
          <span className="condition-type-text">{getConditionTypeText(data.conditionType)}</span>
        </div>
        
        {data.value && (
          <div className="condition-value-container">
            <span className="condition-label">{t('funnels.conditionValue', 'Value')}:</span>
            <span className="condition-value">{data.value}</span>
          </div>
        )}
        
        <div className="condition-paths">
          <div className="path-indicator true">
            <FaCheck /> <span>{t('common.yes', 'Yes')}</span>
          </div>
          <div className="path-indicator false">
            <FaTimes /> <span>{t('common.no', 'No')}</span>
          </div>
        </div>
      </div>
      
      <div className="node-actions">
        <button 
          className="node-action-btn edit"
          onClick={data.onEdit}
          title={t('funnels.editCondition', 'Edit Condition')}
        >
          <FaEdit />
        </button>
        <button 
          className="node-action-btn delete"
          onClick={data.onDelete}
          title={t('common.delete', 'Delete')}
        >
          <FaTrash />
        </button>
      </div>
      
      <div className="handle-label true-label">{t('common.yes', 'Yes')}</div>
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        className="condition-handle true"
        isConnectable={isConnectable}
      />
      
      <div className="handle-label false-label">{t('common.no', 'No')}</div>
      <Handle
        type="source"
        position={direction === 'rtl' ? Position.Left : Position.Right}
        id="false"
        className="condition-handle false"
        isConnectable={isConnectable}
      />
    </div>
  );
};

export default ConditionNode;

