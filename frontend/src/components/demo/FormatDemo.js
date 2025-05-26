import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import FormattedValue from '../common/FormattedValue';
import useFormatting from '../../localization/useFormatting';
import './FormatDemo.css';

const FormatDemo = () => {
  const { t } = useTranslation();
  const { locale } = useFormatting();
  
  // Sample data
  const products = [
    {
      id: 1,
      name: 'Advanced Marketing Course',
      price: 299.99,
      releaseDate: new Date(2024, 5, 15),
      sales: 1234
    },
    {
      id: 2,
      name: 'SEO Fundamentals',
      price: 149.50,
      releaseDate: new Date(2024, 2, 10),
      sales: 2567
    },
    {
      id: 3,
      name: 'Social Media Strategy',
      price: 199.99,
      releaseDate: new Date(2024, 8, 5),
      sales: 987
    },
    {
      id: 4,
      name: 'Email Marketing Masterclass',
      price: 249.00,
      releaseDate: new Date(2024, 0, 20),
      sales: 3456
    }
  ];
  
  const transactions = [
    {
      id: 'TX-12345',
      date: new Date(2024, 4, 5, 14, 30),
      amount: 299.99,
      type: 'purchase'
    },
    {
      id: 'TX-12346',
      date: new Date(2024, 4, 6, 9, 15),
      amount: 149.50,
      type: 'purchase'
    },
    {
      id: 'TX-12347',
      date: new Date(2024, 4, 7, 16, 45),
      amount: -50.00,
      type: 'refund'
    },
    {
      id: 'TX-12348',
      date: new Date(2024, 4, 8, 11, 20),
      amount: 199.99,
      type: 'purchase'
    }
  ];
  
  return (
    <div className="format-demo">
      <div className="demo-header">
        <h2>{t('demo.formatDemoTitle')}</h2>
        <p className="demo-description">
          {t('demo.formatDemoDescription')}
        </p>
        <div className="demo-info">
          <span className="info-label">{t('settings.currentLocale')}:</span>
          <span className="info-value">{locale}</span>
        </div>
      </div>
      
      <div className="demo-section">
        <h3>{t('demo.productCatalog')}</h3>
        <div className="table-responsive">
          <table className="demo-table">
            <thead>
              <tr>
                <th>{t('demo.productName')}</th>
                <th>{t('demo.price')}</th>
                <th>{t('demo.releaseDate')}</th>
                <th>{t('demo.totalSales')}</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>
                    <FormattedValue 
                      type="currency" 
                      value={product.price} 
                      className="price-value"
                    />
                  </td>
                  <td>
                    <FormattedValue 
                      type="date" 
                      value={product.releaseDate} 
                      format="long"
                    />
                  </td>
                  <td>
                    <FormattedValue 
                      type="number" 
                      value={product.sales} 
                      decimals={0}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="demo-section">
        <h3>{t('demo.recentTransactions')}</h3>
        <div className="table-responsive">
          <table className="demo-table">
            <thead>
              <tr>
                <th>{t('demo.transactionId')}</th>
                <th>{t('demo.date')}</th>
                <th>{t('demo.time')}</th>
                <th>{t('demo.amount')}</th>
                <th>{t('demo.type')}</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(transaction => (
                <tr key={transaction.id} className={transaction.type === 'refund' ? 'refund-row' : ''}>
                  <td>{transaction.id}</td>
                  <td>
                    <FormattedValue 
                      type="date" 
                      value={transaction.date} 
                      format="default"
                    />
                  </td>
                  <td>
                    <FormattedValue 
                      type="date" 
                      value={transaction.date} 
                      format="time"
                    />
                  </td>
                  <td>
                    <FormattedValue 
                      type="currency" 
                      value={transaction.amount} 
                      className={transaction.type === 'refund' ? 'refund-amount' : 'purchase-amount'}
                    />
                  </td>
                  <td>
                    <span className={`transaction-type ${transaction.type}`}>
                      {t(`demo.${transaction.type}`)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="demo-section">
        <h3>{t('demo.salesSummary')}</h3>
        <div className="summary-cards">
          <div className="summary-card">
            <div className="card-title">{t('demo.totalRevenue')}</div>
            <div className="card-value">
              <FormattedValue 
                type="currency" 
                value={599.48} 
                className="revenue-value"
              />
            </div>
          </div>
          <div className="summary-card">
            <div className="card-title">{t('demo.averageOrderValue')}</div>
            <div className="card-value">
              <FormattedValue 
                type="currency" 
                value={216.49} 
                className="average-value"
              />
            </div>
          </div>
          <div className="summary-card">
            <div className="card-title">{t('demo.totalOrders')}</div>
            <div className="card-value">
              <FormattedValue 
                type="number" 
                value={3} 
                decimals={0}
                className="orders-value"
              />
            </div>
          </div>
          <div className="summary-card">
            <div className="card-title">{t('demo.refundRate')}</div>
            <div className="card-value">
              <FormattedValue 
                type="number" 
                value={25} 
                decimals={0}
                className="refund-rate-value"
              />%
            </div>
          </div>
        </div>
      </div>
      
      <div className="demo-note">
        <div className="note-icon">
          <i className="fas fa-info-circle"></i>
        </div>
        <div className="note-content">
          <p>{t('demo.formatDemoNote')}</p>
        </div>
      </div>
    </div>
  );
};

export default FormatDemo;
