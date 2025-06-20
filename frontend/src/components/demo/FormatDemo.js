import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import FormattedValue from '../common/FormattedValue';
import useFormatting from '../../localization/useFormatting';
import mockData from '../../mockData';
import './FormatDemo.css';

const FormatDemo = () => {
  const { t } = useTranslation('courses');
  const { locale } = useFormatting();
  const products = mockData.FormatDemo_products;
  const transactions = mockData.FormatDemo_transactions;
  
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

