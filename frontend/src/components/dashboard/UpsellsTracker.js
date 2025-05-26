import React, {useState, useCallback} from 'react';
import { FaSort, FaSortUp, FaSortDown, FaChartLine, FaTag, FaEllipsisH } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './UpsellsTracker.css';

const UpsellsTracker = ({ upsells }) => {
  const { t } = useTranslation();
  const [sortField, setSortField] = useState('nameKey');
  const [sortDirection, setSortDirection] = useState('asc');
  
  // If no upsells are provided, use default data
  const upsellsData = upsells || [
    {
      nameKey: 'dashboard.digitalMarketingPack',
      price: 49.99,
      conversions: 123,
      revenue: 6148.77,
      conversionRate: 9.4
    },
    {
      nameKey: 'dashboard.advancedAnalyticsTool',
      price: 29.99,
      conversions: 203,
      revenue: 6087.97,
      conversionRate: 8.7
    },
    {
      nameKey: 'dashboard.contentCreationToolkit',
      price: 19.99,
      conversions: 156,
      revenue: 3118.44,
      conversionRate: 7.8
    },
    {
      nameKey: 'dashboard.seoMasterclass',
      price: 39.99,
      conversions: 87,
      revenue: 3479.13,
      conversionRate: 6.5
    },
    {
      nameKey: 'dashboard.socialMediaBundle',
      price: 24.99,
      conversions: 142,
      revenue: 3548.58,
      conversionRate: 8.4
    }
  ];
  
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
  const getSortIcon = (field) => {
    if (sortField !== field) return <FaSort />;
    return sortDirection === 'asc' ? <FaSortUp /> : <FaSortDown />;
  };
  
  const sortedUpsells = [...upsellsData].sort((a, b) => {
    let comparison = 0;
    
    if (sortField === 'name' || sortField === 'nameKey') {
      comparison = t(a.nameKey).localeCompare(t(b.nameKey));
    } else {
      comparison = a[sortField] - b[sortField];
    }
    
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  return (
    <div className="upsells-tracker">
      <div className="upsells-header">
        <h3>{t('dashboard.upsellsAndOffers')}</h3>
        <button className="header-action-button">
          <FaEllipsisH />
        </button>
      </div>
      <div className="upsells-content">
        <table className="upsells-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('nameKey')}>
                <div className="table-header">
                  <span>{t('common.name')}</span>
                  <span className="sort-icon">{getSortIcon('nameKey')}</span>
                </div>
              </th>
              <th onClick={() => handleSort('conversions')}>
                <div className="table-header">
                  <span>{t('dashboard.conversions')}</span>
                  <span className="sort-icon">{getSortIcon('conversions')}</span>
                </div>
              </th>
              <th onClick={() => handleSort('conversionRate')}>
                <div className="table-header">
                  <span>{t('common.rate')}</span>
                  <span className="sort-icon">{getSortIcon('conversionRate')}</span>
                </div>
              </th>
              <th onClick={() => handleSort('revenue')}>
                <div className="table-header">
                  <span>{t('common.total')}</span>
                  <span className="sort-icon">{getSortIcon('revenue')}</span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedUpsells.map((upsell, index) => (
              <tr key={index}>
                <td>
                  <div className="upsell-name">
                    <span className="upsell-icon"><FaTag /></span>
                    {t(upsell.nameKey)}
                  </div>
                  <div className="upsell-price">${upsell.price}</div>
                </td>
                <td>{upsell.conversions}</td>
                <td>
                  <div className="rate-container">
                    <span className="rate-value" style={{ color: getProgressColor(upsell.conversionRate) }}>
                      {upsell.conversionRate}%
                    </span>
                    <div className="progress-container">
                      <div 
                        className="progress-bar" 
                        style={{ 
                          width: `${Math.min(upsell.conversionRate * 5, 100)}%`,
                          backgroundColor: getProgressColor(upsell.conversionRate)
                        }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="revenue-container">
                    <span className="revenue-value">
                      ${upsell.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="revenue-trend positive">
                      <FaChartLine /> +{Math.floor(Math.random() * 15) + 5}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Helper function to get color based on conversion rate
const getProgressColor = (rate) => {
  if (rate >= 8) return '#10B981'; // Green for high rates
  if (rate >= 5) return '#F59E0B'; // Yellow for medium rates
  return '#EF4444'; // Red for low rates
};

export default UpsellsTracker;
