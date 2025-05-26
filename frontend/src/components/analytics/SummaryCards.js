import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import useFormatting from '../../localization/useFormatting';

const SummaryCards = ({ salesData, engagementData, funnelData }) => {
  const { t } = useTranslation();
  const { formatCurrency, formatNumber } = useFormatting();
  
  // Check if we have all the required data
  if (!salesData?.summary || !engagementData?.summary || !funnelData?.summary) {
    return null;
  }
  
  // Define the summary cards with their data
  const summaryCards = [
    {
      title: t('analytics.totalRevenue'),
      value: formatCurrency(salesData.summary.totalRevenue),
      icon: '💰',
      color: '#4caf50'
    },
    {
      title: t('analytics.totalSales'),
      value: formatNumber(salesData.summary.totalSales, 0),
      icon: '🛒',
      color: '#2196f3'
    },
    {
      title: t('analytics.averageOrderValue'),
      value: formatCurrency(salesData.summary.averageOrderValue),
      icon: '📊',
      color: '#ff9800'
    },
    {
      title: t('analytics.conversionRate'),
      value: `${funnelData.summary.averageConversionRate.toFixed(2)}%`,
      icon: '📈',
      color: '#9c27b0'
    },
    {
      title: t('analytics.activeUsers'),
      value: formatNumber(engagementData.summary.totalActiveUsers / 30, 0),
      icon: '👥',
      color: '#3f51b5'
    },
    {
      title: t('analytics.completionRate'),
      value: `${engagementData.summary.completionRate.toFixed(2)}%`,
      icon: '🎓',
      color: '#e91e63'
    }
  ];
  
  return (
    <div className="summary-cards" style={{ 
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
      gap: '20px',
      marginBottom: '30px'
    }}>
      {summaryCards.map((card, index) => (
        <div key={index} className="summary-card" style={{ 
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          transition: 'transform 0.2s ease-in-out',
          cursor: 'pointer',
          border: `1px solid ${card.color}15`
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <div className="card-icon" style={{ 
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            backgroundColor: `${card.color}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '15px',
            fontSize: '24px'
          }}>
            {card.icon}
          </div>
          <div className="card-content">
            <h4 style={{ margin: '0 0 5px', color: '#666', fontWeight: '500' }}>{card.title}</h4>
            <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', color: card.color }}>{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SummaryCards;
