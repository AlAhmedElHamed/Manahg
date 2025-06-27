import React from 'react';
import { Handle, Position } from 'reactflow';
import { FaEdit, FaEye, FaTrash, FaLink, FaExternalLinkAlt, FaFile, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import './NodeStyles.css';

const LandingPageNode = ({ data, isConnectable, selected }) => {
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  
  // Determine page status
  const getStatusIndicator = () => {
    if (data.status === 'published') {
      return (
        <div className="node-status published" title={t('common.published')}>
          <FaCheckCircle /> {t('common.published')}
        </div>
      );
    } else if (data.status === 'draft') {
      return (
        <div className="node-status draft" title={t('common.draft')}>
          <FaExclamationTriangle /> {t('common.draft')}
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className={`landing-page-node ${selected ? 'selected' : ''} ${data.status || 'draft'}`}>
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
          <FaFile />
        </div>
        <h4>{data.label}</h4>
        {getStatusIndicator()}
      </div>
      
      <div className="node-content">
        {data.thumbnail ? (
          <div className="node-thumbnail">
            <img src={data.thumbnail} alt={data.label} />
          </div>
        ) : (
          <div className="node-thumbnail placeholder">
            <span>{data.label.substring(0, 2).toUpperCase()}</span>
          </div>
        )}
        
        <div className="node-url">
          <FaLink className="url-icon" />
          <span className="url-text" title={`/p/${data.slug}`}>/p/{data.slug}</span>
          <button 
            className="url-copy" 
            onClick={() => navigator.clipboard.writeText(`${window.location.origin}/p/${data.slug}`)}
            title={t('common.copyLink')}
          >
            <FaExternalLinkAlt />
          </button>
        </div>
        
        <div className="node-stats">
          <div className="stat-item">
            <span className="stat-label">{t('common.views')}:</span>
            <span className="stat-value">{data.stats?.views || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">{t('common.conversionRate')}:</span>
            <span className="stat-value conversion-rate">{data.stats?.conversionRate || '0%'}</span>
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

