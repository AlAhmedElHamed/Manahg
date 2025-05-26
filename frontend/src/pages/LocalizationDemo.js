import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import useFormatting from '../localization/useFormatting';
import useTranslationManager from '../localization/useTranslationManager';
import LanguageSelector from '../components/common/LanguageSelector';
import '../components/common/LanguageSelector.css';

const LocalizationDemo = () => {
  const { t } = useTranslation();
  const { direction } = useLanguage();
  const { 
    formatCurrency, 
    formatDate, 
    formatNumber,
    currencySymbol,
    currencyConfig
  } = useFormatting();
  const translationManager = useTranslationManager();
  
  const [amount, setAmount] = useState(1250.75);
  const [date, setDate] = useState(new Date());
  const [number, setNumber] = useState(1234567.89);
  
  // Sample products for demonstrating localized formatting
  const products = [
    { id: 1, name: t('demo.product1'), price: 49.99, date: new Date(2025, 4, 15) },
    { id: 2, name: t('demo.product2'), price: 99.99, date: new Date(2025, 5, 20) },
    { id: 3, name: t('demo.product3'), price: 149.99, date: new Date(2025, 6, 10) }
  ];
  
  // Get translation stats
  const stats = translationManager.getTranslationStats();
  
  return (
    <div className={`localization-demo ${direction}`} style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <h1>{t('demo.formatDemoTitle')}</h1>
      <p>{t('demo.formatDemoDescription')}</p>
      
      <div style={{ margin: '20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>{t('common.language')}</h2>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div>
            <h4>{t('demo.dropdownVariant')}</h4>
            <LanguageSelector variant="dropdown" />
          </div>
          <div>
            <h4>{t('demo.buttonsVariant')}</h4>
            <LanguageSelector variant="buttons" />
          </div>
          <div>
            <h4>{t('demo.minimalVariant')}</h4>
            <LanguageSelector variant="minimal" />
          </div>
        </div>
      </div>
      
      <div style={{ margin: '40px 0' }}>
        <h2>{t('demo.currencyFormatting')}</h2>
        <p>{t('demo.currentCurrency', { currency: currencyConfig.currency })}</p>
        
        <div style={{ display: 'flex', gap: '20px', margin: '20px 0' }}>
          <div>
            <label htmlFor="amount">{t('demo.enterAmount')}</label>
            <input 
              id="amount"
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(parseFloat(e.target.value))} 
              style={{ margin: '0 10px', padding: '5px' }}
            />
          </div>
          <div>
            <strong>{t('demo.formattedAmount')}:</strong> {formatCurrency(amount)}
          </div>
        </div>
      </div>
      
      <div style={{ margin: '40px 0' }}>
        <h2>{t('demo.dateFormatting')}</h2>
        
        <div style={{ display: 'flex', gap: '20px', margin: '20px 0', flexWrap: 'wrap' }}>
          <div>
            <label htmlFor="date">{t('demo.selectDate')}</label>
            <input 
              id="date"
              type="date" 
              value={date.toISOString().split('T')[0]} 
              onChange={(e) => setDate(new Date(e.target.value))} 
              style={{ margin: '0 10px', padding: '5px' }}
            />
          </div>
          <div>
            <strong>{t('demo.defaultFormat')}:</strong> {formatDate(date, 'default')}
          </div>
          <div>
            <strong>{t('demo.shortFormat')}:</strong> {formatDate(date, 'short')}
          </div>
          <div>
            <strong>{t('demo.longFormat')}:</strong> {formatDate(date, 'long')}
          </div>
          <div>
            <strong>{t('demo.timeFormat')}:</strong> {formatDate(date, 'time')}
          </div>
          <div>
            <strong>{t('demo.dateTimeFormat')}:</strong> {formatDate(date, 'dateTime')}
          </div>
        </div>
      </div>
      
      <div style={{ margin: '40px 0' }}>
        <h2>{t('demo.numberFormatting')}</h2>
        
        <div style={{ display: 'flex', gap: '20px', margin: '20px 0', flexWrap: 'wrap' }}>
          <div>
            <label htmlFor="number">{t('demo.enterNumber')}</label>
            <input 
              id="number"
              type="number" 
              value={number} 
              onChange={(e) => setNumber(parseFloat(e.target.value))} 
              style={{ margin: '0 10px', padding: '5px' }}
            />
          </div>
          <div>
            <strong>{t('demo.noDecimals')}:</strong> {formatNumber(number, 0)}
          </div>
          <div>
            <strong>{t('demo.twoDecimals')}:</strong> {formatNumber(number, 2)}
          </div>
          <div>
            <strong>{t('demo.fourDecimals')}:</strong> {formatNumber(number, 4)}
          </div>
        </div>
      </div>
      
      <div style={{ margin: '40px 0' }}>
        <h2>{t('demo.productCatalog')}</h2>
        
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ddd', padding: '10px', textAlign: 'left' }}>{t('demo.productName')}</th>
              <th style={{ border: '1px solid #ddd', padding: '10px', textAlign: 'left' }}>{t('demo.productPrice')}</th>
              <th style={{ border: '1px solid #ddd', padding: '10px', textAlign: 'left' }}>{t('demo.releaseDate')}</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id}>
                <td style={{ border: '1px solid #ddd', padding: '10px' }}>{product.name}</td>
                <td style={{ border: '1px solid #ddd', padding: '10px' }}>{formatCurrency(product.price)}</td>
                <td style={{ border: '1px solid #ddd', padding: '10px' }}>{formatDate(product.date, 'long')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div style={{ margin: '40px 0' }}>
        <h2>{t('demo.translationStats')}</h2>
        
        <div style={{ display: 'flex', gap: '20px', margin: '20px 0' }}>
          <div style={{ flex: 1, padding: '20px', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
            <h3>{t('demo.completionRate')}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ 
                width: '100%', 
                height: '20px', 
                backgroundColor: '#e0e0e0', 
                borderRadius: '10px',
                overflow: 'hidden'
              }}>
                <div style={{ 
                  width: `${stats.completionPercentage}%`, 
                  height: '100%', 
                  backgroundColor: '#4caf50',
                  borderRadius: '10px 0 0 10px'
                }} />
              </div>
              <span>{stats.completionPercentage}%</span>
            </div>
            <p>{t('demo.translatedKeys')}: {stats.translatedCount}</p>
            <p>{t('demo.totalKeys')}: {stats.totalCount}</p>
            <p>{t('demo.missingKeys')}: {stats.missingCount}</p>
          </div>
        </div>
      </div>
      
      <div style={{ margin: '40px 0' }}>
        <h2>{t('demo.rtlSupport')}</h2>
        <p>{t('demo.rtlDescription')}</p>
        
        <div style={{ 
          padding: '20px', 
          backgroundColor: direction === 'rtl' ? '#f0f7ff' : '#f5f5f5', 
          borderRadius: '8px',
          direction: direction === 'rtl' ? 'rtl' : 'ltr',
          textAlign: direction === 'rtl' ? 'right' : 'left',
          margin: '20px 0'
        }}>
          <h3>{t('demo.rtlExample')}</h3>
          <p>{t('demo.rtlText')}</p>
          <div style={{ display: 'flex', justifyContent: direction === 'rtl' ? 'flex-start' : 'flex-end' }}>
            <button style={{ 
              padding: '10px 20px', 
              backgroundColor: '#2196f3', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer'
            }}>
              {t('common.submit')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocalizationDemo;
