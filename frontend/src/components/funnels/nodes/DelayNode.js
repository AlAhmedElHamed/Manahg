import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { 
  FaEdit, FaTrash, FaClock, FaCalendarAlt, FaPlay, FaPause, 
  FaStop, FaUsers, FaChartLine, FaEye, FaCog, FaHourglass,
  FaCalendarDay, FaCalendarWeek, FaBell, FaRandom
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import './NodeStyles.css';

const DelayNode = ({ data, isConnectable, selected }) => {
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);
  
  const getDelayTypeIcon = (type) => {
    switch (type) {
      case 'fixed':
        return <FaClock />;
      case 'scheduled':
        return <FaCalendarAlt />;
      case 'random':
        return <FaRandom />;
      case 'business_hours':
        return <FaCalendarDay />;
      case 'optimal_time':
        return <FaBell />;
      default:
        return <FaHourglass />;
    }
  };
  
  const getDelayTypeText = (type) => {
    switch (type) {
      case 'fixed':
        return t('funnels.fixedDelay', 'Fixed Delay');
      case 'scheduled':
        return t('funnels.scheduledDelay', 'Scheduled');
      case 'random':
        return t('funnels.randomDelay', 'Random Delay');
      case 'business_hours':
        return t('funnels.businessHours', 'Business Hours');
      case 'optimal_time':
        return t('funnels.optimalTime', 'Optimal Time');
      default:
        return t('funnels.delay', 'Delay');
    }
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#28a745';
      case 'paused':
        return '#ffc107';
      case 'stopped':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <FaPlay />;
      case 'paused':
        return <FaPause />;
      case 'stopped':
        return <FaStop />;
      default:
        return <FaCog />;
    }
  };
  
  const formatDuration = (duration, unit) => {
    if (!duration) return t('funnels.notSet', 'Not set');
    
    switch (unit) {
      case 'minutes':
        return `${duration} ${duration === 1 ? t('funnels.minute', 'minute') : t('funnels.minutes', 'minutes')}`;
      case 'hours':
        return `${duration} ${duration === 1 ? t('funnels.hour', 'hour') : t('funnels.hours', 'hours')}`;
      case 'days':
        return `${duration} ${duration === 1 ? t('funnels.day', 'day') : t('funnels.days', 'days')}`;
      case 'weeks':
        return `${duration} ${duration === 1 ? t('funnels.week', 'week') : t('funnels.weeks', 'weeks')}`;
      default:
        return `${duration} ${unit || t('funnels.units', 'units')}`;
    }
  };
  
  const formatTime = (time) => {
    if (!time) return t('funnels.notSet', 'Not set');
    return new Date(`2000-01-01T${time}`).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };
  
  const getNextExecution = () => {
    if (!data.nextExecution) return t('funnels.notScheduled', 'Not scheduled');
    return new Date(data.nextExecution).toLocaleString();
  };

  return (
    <div className={`delay-node ${selected ? 'selected' : ''} ${data.delayType || 'fixed'}`}>
      {/* Target handle (input) */}
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        className="delay-handle"
      />
      
      <div className="node-header">
        <div className="node-icon delay">
          {getDelayTypeIcon(data.delayType)}
        </div>
        <div className="delay-header-content">
          <h4>{data.label || getDelayTypeText(data.delayType)}</h4>
          <div className="delay-duration">
            {data.delayType === 'fixed' && (
              <span>{formatDuration(data.duration, data.unit)}</span>
            )}
            {data.delayType === 'scheduled' && (
              <span>{formatTime(data.scheduledTime)}</span>
            )}
            {data.delayType === 'random' && (
              <span>
                {formatDuration(data.minDuration, data.unit)} - {formatDuration(data.maxDuration, data.unit)}
              </span>
            )}
            {data.delayType === 'business_hours' && (
              <span>{data.businessHours || '9 AM - 5 PM'}</span>
            )}
            {data.delayType === 'optimal_time' && (
              <span>{t('funnels.aiOptimized', 'AI Optimized')}</span>
            )}
          </div>
        </div>
        <div className="delay-status">
          <div 
            className="status-indicator"
            style={{ backgroundColor: getStatusColor(data.status) }}
            title={data.status}
          >
            {getStatusIcon(data.status)}
          </div>
        </div>
      </div>
      
      <div className="node-content">
        <div className="delay-visualization">
          <div className="delay-timeline">
            <div className="timeline-start">
              <div className="timeline-point start" />
              <span className="timeline-label">{t('funnels.start', 'Start')}</span>
            </div>
            <div className="timeline-delay">
              <div className="delay-bar">
                <div className="delay-progress" style={{ width: `${data.progress || 0}%` }} />
              </div>
              <span className="delay-label">
                {data.delayType === 'fixed' && formatDuration(data.duration, data.unit)}
                {data.delayType === 'scheduled' && t('funnels.waitUntil', 'Wait until')}
                {data.delayType === 'random' && t('funnels.randomWait', 'Random wait')}
                {data.delayType === 'business_hours' && t('funnels.businessHoursOnly', 'Business hours only')}
                {data.delayType === 'optimal_time' && t('funnels.optimalTiming', 'Optimal timing')}
              </span>
            </div>
            <div className="timeline-end">
              <div className="timeline-point end" />
              <span className="timeline-label">{t('funnels.continue', 'Continue')}</span>
            </div>
          </div>
        </div>
        
        <div className="delay-stats">
          <div className="stat-item">
            <FaUsers className="stat-icon" />
            <span className="stat-label">{t('funnels.waiting', 'Waiting')}:</span>
            <span className="stat-value">{data.stats?.waiting || 0}</span>
          </div>
          <div className="stat-item">
            <FaChartLine className="stat-icon" />
            <span className="stat-label">{t('funnels.completed', 'Completed')}:</span>
            <span className="stat-value">{data.stats?.completed || 0}</span>
          </div>
        </div>
        
        {data.nextExecution && (
          <div className="next-execution">
            <FaCalendarAlt className="execution-icon" />
            <span className="execution-label">{t('funnels.nextExecution', 'Next execution')}:</span>
            <span className="execution-time">{getNextExecution()}</span>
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
        <div className="delay-details-panel">
          <div className="details-section">
            <h5>{t('funnels.delaySettings', 'Delay Settings')}</h5>
            
            {data.delayType === 'scheduled' && (
              <div className="scheduled-settings">
                <div className="setting-item">
                  <span className="setting-label">{t('funnels.scheduledDate', 'Scheduled Date')}:</span>
                  <span className="setting-value">{data.scheduledDate || t('funnels.notSet', 'Not set')}</span>
                </div>
                <div className="setting-item">
                  <span className="setting-label">{t('funnels.timezone', 'Timezone')}:</span>
                  <span className="setting-value">{data.timezone || 'UTC'}</span>
                </div>
              </div>
            )}
            
            {data.delayType === 'business_hours' && (
              <div className="business-hours-settings">
                <div className="setting-item">
                  <span className="setting-label">{t('funnels.workingDays', 'Working Days')}:</span>
                  <span className="setting-value">{data.workingDays || 'Mon-Fri'}</span>
                </div>
                <div className="setting-item">
                  <span className="setting-label">{t('funnels.holidays', 'Skip Holidays')}:</span>
                  <span className="setting-value">{data.skipHolidays ? t('common.yes', 'Yes') : t('common.no', 'No')}</span>
                </div>
              </div>
            )}
            
            {data.delayType === 'optimal_time' && (
              <div className="optimal-time-settings">
                <div className="setting-item">
                  <span className="setting-label">{t('funnels.optimizationGoal', 'Optimization Goal')}:</span>
                  <span className="setting-value">{data.optimizationGoal || t('funnels.engagement', 'Engagement')}</span>
                </div>
                <div className="setting-item">
                  <span className="setting-label">{t('funnels.learningPeriod', 'Learning Period')}:</span>
                  <span className="setting-value">{data.learningPeriod || '7 days'}</span>
                </div>
              </div>
            )}
            
            <div className="setting-item">
              <span className="setting-label">{t('funnels.maxWaitTime', 'Max Wait Time')}:</span>
              <span className="setting-value">{formatDuration(data.maxWaitTime, data.maxWaitUnit) || t('funnels.unlimited', 'Unlimited')}</span>
            </div>
            
            {data.conditions && data.conditions.length > 0 && (
              <div className="delay-conditions">
                <h6>{t('funnels.conditions', 'Conditions')}</h6>
                {data.conditions.map((condition, index) => (
                  <div key={index} className="condition-item">
                    <span className="condition-text">{condition.description}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="details-section">
            <h5>{t('funnels.executionHistory', 'Execution History')}</h5>
            <div className="execution-history">
              {data.executionHistory?.slice(0, 5).map((execution, index) => (
                <div key={index} className="execution-item">
                  <div className="execution-time">
                    {new Date(execution.timestamp).toLocaleString()}
                  </div>
                  <div className="execution-count">
                    {execution.count} {t('funnels.users', 'users')}
                  </div>
                </div>
              )) || (
                <div className="no-history">{t('funnels.noExecutionHistory', 'No execution history')}</div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Source handle (output) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        isConnectable={isConnectable}
        className="delay-handle"
      />
    </div>
  );
};

export default DelayNode;