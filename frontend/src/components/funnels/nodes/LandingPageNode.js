import React, { useCallback } from 'react';
import { Handle, Position } from 'reactflow';
import { FaEdit, FaEye, FaTrash } from 'react-icons/fa';
import { useTranslation } from '../../../hooks/useTranslation';
import { useLanguage } from '../../../context/LanguageContext';
import './NodeStyles.css';

const LandingPageNode = ({ data, isConnectable }) => {
  const { t } = useTranslation();
  const { direction } = useLanguage();
  
  return (
    <div className="landing-page-node">
      {/* Target handle (input) */}
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        className="landing-page-handle"
      />
      
      <div className="node-header">
        <div className="node-icon">
          <i className="fas fa-file"></i>
        </div>
        <h4>{data.label}</h4>
      </div>
      
      <div className="node-content">
        {data.thumbnail && (
          <div className="node-thumbnail">
            <img src={data.thumbnail} alt={data.label} />
          </div>
        )}
        
        <div className="node-stats">
          <div className="stat-item">
            <span className="stat-label">{t('common.views')}:</span>
            <span className="stat-value">{data.stats?.views || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">{t('common.conversionRate')}:</span>
            <span className="stat-value">{data.stats?.conversionRate || '0%'}</span>
          </div>
        </div>
      </div>
      
      <div className="node-actions">
        <button 
          className="node-action-btn edit"
          onClick={data.onEdit}
          title={t('common.edit')}
        >
          <FaEdit />
        </button>
        <button 
          className="node-action-btn preview"
          onClick={data.onPreview}
          title={t('common.view')}
        >
          <FaEye />
        </button>
        <button 
          className="node-action-btn delete"
          onClick={data.onDelete}
          title={t('common.delete')}
        >
          <FaTrash />
        </button>
      </div>
      
      {/* Source handle (output) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        isConnectable={isConnectable}
        className="landing-page-handle"
      />
    </div>
  );
};

export default LandingPageNode;
