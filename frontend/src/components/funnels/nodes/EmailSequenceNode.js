import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { 
  FaEdit, FaTrash, FaEnvelope, FaEnvelopeOpen, FaClock, 
  FaUsers, FaChartLine, FaPlay, FaPause, FaStop, FaCog,
  FaCalendarAlt, FaPercentage, FaEye, FaMousePointer
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import './NodeStyles.css';

const EmailSequenceNode = ({ data, isConnectable, selected }) => {
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);
  
  const getSequenceStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <FaPlay />;
      case 'paused':
        return <FaPause />;
      case 'stopped':
        return <FaStop />;
      case 'draft':
        return <FaCog />;
      default:
        return <FaEnvelope />;
    }
  };
  
  const getSequenceStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#28a745';
      case 'paused':
        return '#ffc107';
      case 'stopped':
        return '#dc3545';
      case 'draft':
        return '#6c757d';
      default:
        return '#6c757d';
    }
  };
  
  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(1)}%`;
  };
  
  const formatDuration = (days) => {
    if (days < 1) {
      return `${Math.round(days * 24)}h`;
    } else if (days === 1) {
      return '1 day';
    } else {
      return `${days} days`;
    }
  };

  return (
    <div className={`email-sequence-node ${selected ? 'selected' : ''} ${data.status || 'draft'}`}>
      {/* Target handle (input) */}
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        className="email-sequence-handle"
      />
      
      <div className="node-header">
        <div className="node-icon email-sequence">
          {getSequenceStatusIcon(data.status)}
        </div>
        <div className="sequence-header-content">
          <h4>{data.label || t('funnels.emailSequence', 'Email Sequence')}</h4>
          <div className="sequence-meta">
            <span className="email-count">
              <FaEnvelope /> {data.emailCount || 0} {t('funnels.emails', 'emails')}
            </span>
            <span className="sequence-duration">
              <FaClock /> {formatDuration(data.duration || 0)}
            </span>
          </div>
        </div>
        <div 
          className="sequence-status-indicator"
          style={{ backgroundColor: getSequenceStatusColor(data.status) }}
          title={data.status}
        />
      </div>
      
      <div className="node-content">
        <div className="sequence-preview">
          {data.emails && data.emails.length > 0 ? (
            <div className="email-list-preview">
              {data.emails.slice(0, 3).map((email, index) => (
                <div key={index} className="email-preview-item">
                  <div className="email-icon">
                    <FaEnvelope />
                  </div>
                  <div className="email-info">
                    <span className="email-subject">{email.subject}</span>
                    <span className="email-delay">
                      {index === 0 ? t('funnels.immediate', 'Immediate') : 
                       `+${email.delay || index} ${t('funnels.days', 'days')}`}
                    </span>
                  </div>
                </div>
              ))}
              {data.emails.length > 3 && (
                <div className="email-preview-more">
                  +{data.emails.length - 3} {t('funnels.moreEmails', 'more emails')}
                </div>
              )}
            </div>
          ) : (
            <div className="empty-sequence">
              <FaEnvelope className="empty-icon" />
              <span>{t('funnels.noEmailsConfigured', 'No emails configured')}</span>
            </div>
          )}
        </div>
        
        <div className="sequence-stats">
          <div className="stat-item">
            <FaUsers className="stat-icon" />
            <span className="stat-label">{t('funnels.subscribers', 'Subscribers')}:</span>
            <span className="stat-value">{data.stats?.subscribers || 0}</span>
          </div>
          <div className="stat-item">
            <FaEnvelopeOpen className="stat-icon" />
            <span className="stat-label">{t('funnels.openRate', 'Open Rate')}:</span>
            <span className="stat-value">{formatPercentage(data.stats?.openRate)}</span>
          </div>
          <div className="stat-item">
            <FaMousePointer className="stat-icon" />
            <span className="stat-label">{t('funnels.clickRate', 'Click Rate')}:</span>
            <span className="stat-value">{formatPercentage(data.stats?.clickRate)}</span>
          </div>
        </div>
        
        {data.trigger && (
          <div className="sequence-trigger">
            <span className="trigger-label">{t('funnels.trigger', 'Trigger')}:</span>
            <span className="trigger-value">{data.trigger}</span>
          </div>
        )}
      </div>
      
      <div className="node-actions">
        <button 
          className="node-action-btn details"
          onClick={() => setShowDetails(!showDetails)}
          title={t('funnels.viewDetails', 'View Details')}
        >
          <FaEye />
        </button>
        <button 
          className="node-action-btn edit"
          onClick={data.onEdit}
          title={t('common.edit')}
        >
          <FaEdit />
        </button>
        <button 
          className="node-action-btn analytics"
          onClick={data.onAnalytics}
          title={t('funnels.viewAnalytics', 'View Analytics')}
        >
          <FaChartLine />
        </button>
        <button 
          className="node-action-btn delete"
          onClick={data.onDelete}
          title={t('common.delete')}
        >
          <FaTrash />
        </button>
      </div>
      
      {showDetails && (
        <div className="sequence-details-panel">
          <div className="details-section">
            <h5>{t('funnels.sequenceSettings', 'Sequence Settings')}</h5>
            <div className="setting-item">
              <span className="setting-label">{t('funnels.sendTime', 'Send Time')}:</span>
              <span className="setting-value">{data.sendTime || '9:00 AM'}</span>
            </div>
            <div className="setting-item">
              <span className="setting-label">{t('funnels.timezone', 'Timezone')}:</span>
              <span className="setting-value">{data.timezone || 'UTC'}</span>
            </div>
            <div className="setting-item">
              <span className="setting-label">{t('funnels.frequency', 'Frequency')}:</span>
              <span className="setting-value">{data.frequency || t('funnels.daily', 'Daily')}</span>
            </div>
            {data.tags && data.tags.length > 0 && (
              <div className="setting-item">
                <span className="setting-label">{t('funnels.tags', 'Tags')}:</span>
                <div className="tag-list">
                  {data.tags.map((tag, index) => (
                    <span key={index} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {data.emails && data.emails.length > 0 && (
            <div className="details-section">
              <h5>{t('funnels.emailBreakdown', 'Email Breakdown')}</h5>
              <div className="email-breakdown">
                {data.emails.map((email, index) => (
                  <div key={index} className="email-breakdown-item">
                    <div className="email-number">{index + 1}</div>
                    <div className="email-details">
                      <div className="email-subject">{email.subject}</div>
                      <div className="email-stats">
                        <span className="open-rate">
                          <FaEnvelopeOpen /> {formatPercentage(email.stats?.openRate)}
                        </span>
                        <span className="click-rate">
                          <FaMousePointer /> {formatPercentage(email.stats?.clickRate)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Source handles for different outcomes */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="completed"
        className="email-sequence-handle completed"
        isConnectable={isConnectable}
      />
      <div className="handle-label completed-label">{t('funnels.completed', 'Completed')}</div>
      
      <Handle
        type="source"
        position={direction === 'rtl' ? Position.Left : Position.Right}
        id="unsubscribed"
        className="email-sequence-handle unsubscribed"
        isConnectable={isConnectable}
      />
      <div className="handle-label unsubscribed-label">{t('funnels.unsubscribed', 'Unsubscribed')}</div>
    </div>
  );
};

export default EmailSequenceNode;