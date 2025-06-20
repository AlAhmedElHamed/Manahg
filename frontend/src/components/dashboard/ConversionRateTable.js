import React, { useCallback } from 'react';
import { FaUser, FaShoppingCart, FaMoneyBillWave, FaCheck } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './ConversionRateTable.css';

const ConversionRateTable = ({ data }) => {
  const { t } = useTranslation('courses');
  // If no data is provided, use default data
  const tableData = data || [
    {
      name: t('dashboard.visitors'),
      total: 1245,
      percentage: 100,
      icon: <FaUser />,
      iconColor: '#6366F1'
    },
    {
      name: t('dashboard.addToCart'),
      total: 845,
      percentage: 67.9,
      icon: <FaShoppingCart />,
      iconColor: '#F59E0B'
    },
    {
      name: t('dashboard.sales'),
      total: 389,
      percentage: 31.2,
      icon: <FaMoneyBillWave />,
      iconColor: '#10B981'
    },
    {
      name: t('dashboard.completed'),
      total: 289,
      percentage: 23.2,
      icon: <FaCheck />,
      iconColor: '#8B5CF6'
    }
  ];

  return (
    <div className="conversion-rate-table">
      <div className="conversion-rate-header">
        <h3>{t('dashboard.conversionRateTable')}</h3>
      </div>
      <div className="conversion-rate-content">
        <table>
          <thead>
            <tr>
              <th>{t('common.type')}</th>
              <th>{t('common.total')}</th>
              <th className="percentage-column">{t('common.rate')}</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((item, index) => (
              <tr key={index}>
                <td>
                  <div className="conversion-step">
                    <div 
                      className="conversion-step-icon" 
                      style={{ backgroundColor: item.iconColor }}
                    >
                      {item.icon}
                    </div>
                    <span className="conversion-step-name">{item.name}</span>
                  </div>
                </td>
                <td>{item.total.toLocaleString()}</td>
                <td className="percentage-column">{item.percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ConversionRateTable;

