import React, { useCallback } from 'react';
import { FaFunnelDollar, FaUsers, FaChartLine, FaMoneyBillWave } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './TopSellingFunnels.css';

const TopSellingFunnels = ({ funnels }) => {
  const { t } = useTranslation('dashboard');
  // If no funnels are provided, use default data
  const funnelsData = funnels || [
    {
      nameKey: 'dashboard.digitalMarketingMasterclass',
      visitors: 845,
      conversionRate: 9.2,
      revenue: 7890
    },
    {
      nameKey: 'dashboard.webDevelopmentBootcamp',
      visitors: 723,
      conversionRate: 8.7,
      revenue: 6540
    },
    {
      nameKey: 'dashboard.socialMediaStrategyCourse',
      visitors: 512,
      conversionRate: 7.5,
      revenue: 4320
    }
  ];

  return (
    <div className="top-selling-funnels">
      <div className="top-selling-header">
        <h3>{t('dashboard.topSellingFunnels')}</h3>
      </div>
      <div className="funnel-list">
        {funnelsData.map((funnel, index) => (
          <div key={index} className="funnel-item">
            <div className="funnel-header">
              <div className="funnel-icon">
                <FaFunnelDollar />
              </div>
              <h4 className="funnel-name">{t(funnel.nameKey)}</h4>
            </div>
            <div className="funnel-metrics">
              <div className="funnel-metric">
                <div className="metric-header">
                  <div className="metric-icon visitors">
                    <FaUsers />
                  </div>
                  <div className="metric-label">{t('dashboard.visitors')}</div>
                </div>
                <div className="metric-value">{funnel.visitors.toLocaleString()}</div>
                <div className="progress-container">
                  <div 
                    className="progress-bar visitors" 
                    style={{ width: `${Math.min((funnel.visitors / 1000) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
              <div className="funnel-metric">
                <div className="metric-header">
                  <div className="metric-icon conversion">
                    <FaChartLine />
                  </div>
                  <div className="metric-label">{t('dashboard.conversionRate')}</div>
                </div>
                <div className="metric-value">{funnel.conversionRate}%</div>
                <div className="progress-container">
                  <div 
                    className="progress-bar conversion" 
                    style={{ width: `${Math.min(funnel.conversionRate * 5, 100)}%` }}
                  ></div>
                </div>
              </div>
              <div className="funnel-metric">
                <div className="metric-header">
                  <div className="metric-icon revenue">
                    <FaMoneyBillWave />
                  </div>
                  <div className="metric-label">{t('dashboard.revenue')}</div>
                </div>
                <div className="metric-value">${funnel.revenue.toLocaleString()}</div>
                <div className="progress-container">
                  <div 
                    className="progress-bar revenue" 
                    style={{ width: `${Math.min((funnel.revenue / 10000) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopSellingFunnels;
