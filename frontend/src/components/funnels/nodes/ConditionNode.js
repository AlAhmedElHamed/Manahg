import React, { useCallback } from 'react';
import { Handle, Position } from 'reactflow';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { useTranslation } from '../../../hooks/useTranslation';
import { useLanguage } from '../../../context/LanguageContext';
import './NodeStyles.css';

const ConditionNode = ({ data, isConnectable }) => {
  const { t } = useTranslation();
  const { direction } = useLanguage();
  
  const getConditionTypeText = (type) => {
    switch (type) {
      case 'formSubmitted':
        return t('funnels.conditionTypeFormSubmitted');
      case 'buttonClicked':
        return t('funnels.conditionTypeButtonClicked');
      case 'timeSpent':
        return t('funnels.conditionTypeTimeSpent');
      case 'custom':
        return t('funnels.conditionTypeCustom');
      default:
        return t('funnels.conditionTypeDefault');
    }
  };
  
  return (
    <div className="condition-node">
      <Handle
        type="target"
        position={Position.Top}
        className="condition-handle"
        isConnectable={isConnectable}
      />
      
      <div className="node-header">
        <div className="node-icon condition">
          <i className="fas fa-code-branch"></i>
        </div>
        <h4>{t('funnels.conditionNode')}</h4>
      </div>
      
      <div className="node-content">
        <div className="condition-type">
          <span className="condition-label">{t('funnels.conditionType')}:</span>
          <span className="condition-value">{getConditionTypeText(data.conditionType)}</span>
        </div>
        
        {data.value && (
          <div className="condition-value-container">
            <span className="condition-label">{t('funnels.conditionValue')}:</span>
            <span className="condition-value">{data.value}</span>
          </div>
        )}
      </div>
      
      <div className="node-actions">
        <button 
          className="node-action-btn edit"
          onClick={data.onEdit}
          title={t('funnels.editCondition')}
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
      
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        className="condition-handle true"
        isConnectable={isConnectable}
      />
      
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
