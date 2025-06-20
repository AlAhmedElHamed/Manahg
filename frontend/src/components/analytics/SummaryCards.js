import React from 'react';
import { useTranslation } from 'react-i18next';
import useFormatting from '../../localization/useFormatting';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShoppingCart, faUsers, faEye, faChartLine, faGraduationCap, faMoneyBillWave } from '@fortawesome/free-solid-svg-icons';


const SummaryCards = ({ salesData, engagementData, funnelData }) => {
  const { t } = useTranslation('courses');
  const { formatCurrency, formatNumber } = useFormatting();
  
  // Check if we have all the required data
  if (!salesData?.summary || !engagementData?.summary || !funnelData?.summary) {
    return null;
  }
  
  // Create summary cards from real data
  const summaryCards = [
    {
      title: t('analytics.totalRevenue'),
      value: formatCurrency(salesData.summary.totalRevenue),
      color: '#4CAF50',
      icon: <FontAwesomeIcon icon={faMoneyBillWave} color="#4CAF50" />
    },
    {
      title: t('analytics.totalSales'),
      value: formatNumber(salesData.summary.totalSales),
      color: '#2196F3',
      icon: <FontAwesomeIcon icon={faShoppingCart} color="#2196F3" />
    },
    {
      title: t('analytics.activeStudents'),
      value: formatNumber(engagementData.summary.activeStudents),
      color: '#FF9800',
      icon: <FontAwesomeIcon icon={faUsers} color="#FF9800" />
    },
    {
      title: t('analytics.courseCompletionRate'),
      value: `${engagementData.summary.completionRate}%`,
      color: '#9C27B0',
      icon: <FontAwesomeIcon icon={faGraduationCap} color="#9C27B0" />
    },
    {
      title: t('analytics.averageConversionRate'),
      value: `${funnelData.summary.conversionRate}%`,
      color: '#F44336',
      icon: <FontAwesomeIcon icon={faChartLine} color="#F44336" />
    },
    {
      title: t('analytics.totalPageViews'),
      value: formatNumber(funnelData.summary.pageViews),
      color: '#607D8B',
      icon: <FontAwesomeIcon icon={faEye} color="#607D8B" />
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

