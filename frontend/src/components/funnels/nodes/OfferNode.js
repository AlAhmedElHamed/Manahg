import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { 
  FaEdit, FaTrash, FaShoppingCart, FaPercent, FaGift, 
  FaChartLine, FaEye, FaCog, FaExternalLinkAlt, FaTag,
  FaClock, FaUsers, FaDollarSign, FaRobot 
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import AdvancedOfferConfig from '../offers/AdvancedOfferConfig';
import { useLanguage } from '../../../contexts/LanguageContext';
import './NodeStyles.css';

const OfferNode = ({ data, isConnectable, selected }) => {
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);
  const [showAdvancedConfig, setShowAdvancedConfig] = useState(false);
  
  const getOfferTypeIcon = (type) => {
    switch (type) {
      case 'main_offer':
        return <FaShoppingCart />;
      case 'upsell':
        return <FaGift />;
      case 'downsell':
        return <FaPercent />;
      case 'cross_sell':
        return <FaTag />;
      case 'bump_offer':
        return <FaDollarSign />;
      default:
        return <FaShoppingCart />;
    }
  };
  
  const getOfferTypeText = (type) => {
    switch (type) {
      case 'main_offer':
        return t('funnels.mainOffer', 'Main Offer');
      case 'upsell':
        return t('funnels.upsell', 'Upsell');
      case 'downsell':
        return t('funnels.downsell', 'Downsell');
      case 'cross_sell':
        return t('funnels.crossSell', 'Cross-sell');
      case 'bump_offer':
        return t('funnels.bumpOffer', 'Order Bump');
      default:
        return t('funnels.offer', 'Offer');
    }
  };
  
  const getOfferStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#28a745';
      case 'paused':
        return '#ffc107';
      case 'draft':
        return '#6c757d';
      case 'expired':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };
  
  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount || 0);
  };
  
  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(1)}%`;
  };

  return (
    <div className={`offer-node ${selected ? 'selected' : ''} ${data.offerType || 'main_offer'}`}>
      {/* Target handle (input) */}
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        className="offer-handle"
      />
      
      <div className="node-header">
        <div className="node-icon offer">
          {getOfferTypeIcon(data.offerType)}
        </div>
        <div className="offer-header-content">
          <h4>{data.label || getOfferTypeText(data.offerType)}</h4>
          <div className="offer-price">
            {formatCurrency(data.price, data.currency)}
            {data.originalPrice && data.originalPrice > data.price && (
              <span className="original-price">{formatCurrency(data.originalPrice, data.currency)}</span>
            )}
          </div>
        </div>
        <div 
          className="offer-status-indicator"
          style={{ backgroundColor: getOfferStatusColor(data.status) }}
          title={data.status}
        />
      </div>
      
      <div className="node-content">
        {data.thumbnail ? (
          <div className="offer-thumbnail">
            <img src={data.thumbnail} alt={data.label} />
          </div>
        ) : (
          <div className="offer-thumbnail placeholder">
            <FaShoppingCart />
          </div>
        )}
        
        <div className="offer-details">
          <div className="offer-meta">
            <span className="offer-type-badge">{getOfferTypeText(data.offerType)}</span>
            {data.discount && (
              <span className="discount-badge">
                <FaPercent /> {data.discount}% OFF
              </span>
            )}
          </div>
          
          {data.description && (
            <p className="offer-description">{data.description}</p>
          )}
          
          <div className="offer-stats">
            <div className="stat-item">
              <FaUsers className="stat-icon" />
              <span className="stat-label">{t('funnels.conversions', 'Conversions')}:</span>
              <span className="stat-value">{data.stats?.conversions || 0}</span>
            </div>
            <div className="stat-item">
              <FaChartLine className="stat-icon" />
              <span className="stat-label">{t('funnels.conversionRate', 'Rate')}:</span>
              <span className="stat-value">{formatPercentage(data.stats?.conversionRate)}</span>
            </div>
            <div className="stat-item">
              <FaDollarSign className="stat-icon" />
              <span className="stat-label">{t('funnels.revenue', 'Revenue')}:</span>
              <span className="stat-value">{formatCurrency(data.stats?.revenue, data.currency)}</span>
            </div>
          </div>
          
          {data.timeLimit && (
            <div className="offer-timer">
              <FaClock className="timer-icon" />
              <span className="timer-text">
                {t('funnels.limitedTime', 'Limited Time')}: {data.timeLimit}
              </span>
            </div>
          )}
        </div>
      </div>
      
      <div className="node-actions">
        <button 
          className="node-action-btn config-btn"
          onClick={() => setShowAdvancedConfig(true)}
          title={t('offers.advancedConfig', 'Advanced Configuration')}
        >
          <FaCog />
        </button>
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
          className="node-action-btn preview"
          onClick={data.onPreview}
          title={t('common.preview')}
        >
          <FaExternalLinkAlt />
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
        <div className="offer-details-panel">
          <div className="details-section">
            <h5>{t('funnels.offerSettings', 'Offer Settings')}</h5>
            <div className="setting-item">
              <span className="setting-label">{t('funnels.inventory', 'Inventory')}:</span>
              <span className="setting-value">{data.inventory || t('funnels.unlimited', 'Unlimited')}</span>
            </div>
            <div className="setting-item">
              <span className="setting-label">{t('funnels.maxPurchases', 'Max Purchases')}:</span>
              <span className="setting-value">{data.maxPurchases || t('funnels.unlimited', 'Unlimited')}</span>
            </div>
            {data.variants && data.variants.length > 0 && (
              <div className="setting-item">
                <span className="setting-label">{t('funnels.variants', 'Variants')}:</span>
                <span className="setting-value">{data.variants.length}</span>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Advanced Configuration Modal */}
      {showAdvancedConfig && (
        <div className="modal-overlay" onClick={() => setShowAdvancedConfig(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <AdvancedOfferConfig
              offer={data}
              onOfferUpdate={(updatedOffer) => {
                data.onUpdate?.(data.id, updatedOffer);
                setShowAdvancedConfig(false);
              }}
              courses={data.availableCourses || []}
              analytics={data.analytics || {}}
              onClose={() => setShowAdvancedConfig(false)}
            />
            <button 
              className="modal-close-btn"
              onClick={() => setShowAdvancedConfig(false)}
            >
              ×
            </button>
          </div>
        </div>
      )}
      
      {/* Source handles for different outcomes */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="accepted"
        className="offer-handle accepted"
        isConnectable={isConnectable}
      />
      <div className="handle-label accepted-label">{t('funnels.accepted', 'Accepted')}</div>
      
      <Handle
        type="source"
        position={direction === 'rtl' ? Position.Left : Position.Right}
        id="declined"
        className="offer-handle declined"
        isConnectable={isConnectable}
      />
      <div className="handle-label declined-label">{t('funnels.declined', 'Declined')}</div>
    </div>
  );
};

export default OfferNode;