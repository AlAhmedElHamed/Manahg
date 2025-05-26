import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import useFormatting from '../../localization/useFormatting';
import './FormatSettings.css';

const FormatSettings = () => {
  const { t } = useTranslation();
  const { 
    formatCurrency, 
    formatDate, 
    formatNumber,
    currencySymbol,
    currencyConfig,
    dateConfig,
    locale
  } = useFormatting();
  
  // Sample data for demonstration
  const [amount, setAmount] = useState(1234.56);
  const [number, setNumber] = useState(9876.54);
  const today = new Date();
  
  // Currency format examples
  const currencyExamples = [
    { amount: 0, label: t('settings.zero') },
    { amount: 1, label: t('settings.one') },
    { amount: 10.5, label: t('settings.tenFifty') },
    { amount: 1000, label: t('settings.thousand') },
    { amount: 1234.56, label: t('settings.thousandDecimals') },
    { amount: 1000000, label: t('settings.million') }
  ];
  
  // Date format examples
  const dateExamples = [
    { format: 'default', label: t('settings.defaultDateFormat') },
    { format: 'short', label: t('settings.shortDateFormat') },
    { format: 'long', label: t('settings.longDateFormat') },
    { format: 'time', label: t('settings.timeFormat') },
    { format: 'dateTime', label: t('settings.dateTimeFormat') }
  ];
  
  return (
    <div className="format-settings">
      <div className="settings-header">
        <h2>{t('settings.formatSettings')}</h2>
        <p className="settings-description">
          {t('settings.formatSettingsDescription')}
        </p>
      </div>
      
      <div className="settings-content">
        <div className="format-section">
          <h3>{t('settings.currencyFormat')}</h3>
          <div className="format-info">
            <div className="info-item">
              <span className="info-label">{t('settings.currencySymbol')}:</span>
              <span className="info-value">{currencySymbol}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('settings.currencyCode')}:</span>
              <span className="info-value">{currencyConfig.currency}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('settings.symbolPosition')}:</span>
              <span className="info-value">
                {currencyConfig.position === 'before' 
                  ? t('settings.beforeAmount') 
                  : t('settings.afterAmount')}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('settings.decimalSeparator')}:</span>
              <span className="info-value">{currencyConfig.decimalSeparator}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('settings.thousandsSeparator')}:</span>
              <span className="info-value">{currencyConfig.thousandsSeparator}</span>
            </div>
          </div>
          
          <div className="format-examples">
            <h4>{t('settings.examples')}</h4>
            <div className="examples-list">
              {currencyExamples.map((example, index) => (
                <div key={index} className="example-item">
                  <span className="example-label">{example.label}:</span>
                  <span className="example-value">{formatCurrency(example.amount)}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="format-interactive">
            <h4>{t('settings.tryIt')}</h4>
            <div className="interactive-input">
              <label htmlFor="amount">{t('settings.enterAmount')}:</label>
              <input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                step="0.01"
              />
            </div>
            <div className="interactive-result">
              <span className="result-label">{t('settings.formattedAmount')}:</span>
              <span className="result-value">{formatCurrency(amount)}</span>
            </div>
          </div>
        </div>
        
        <div className="format-section">
          <h3>{t('settings.dateFormat')}</h3>
          <div className="format-info">
            <div className="info-item">
              <span className="info-label">{t('settings.defaultDateFormat')}:</span>
              <span className="info-value">{dateConfig.dateFormat}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('settings.timeFormat')}:</span>
              <span className="info-value">{dateConfig.timeFormat}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('settings.firstDayOfWeek')}:</span>
              <span className="info-value">{locale === 'ar' ? t('settings.saturday') : t('settings.sunday')}</span>
            </div>
          </div>
          
          <div className="format-examples">
            <h4>{t('settings.examples')}</h4>
            <div className="examples-list">
              {dateExamples.map((example, index) => (
                <div key={index} className="example-item">
                  <span className="example-label">{example.label}:</span>
                  <span className="example-value">{formatDate(today, example.format)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="format-section">
          <h3>{t('settings.numberFormat')}</h3>
          <div className="format-info">
            <div className="info-item">
              <span className="info-label">{t('settings.decimalSeparator')}:</span>
              <span className="info-value">{currencyConfig.decimalSeparator}</span>
            </div>
            <div className="info-item">
              <span className="info-label">{t('settings.thousandsSeparator')}:</span>
              <span className="info-value">{currencyConfig.thousandsSeparator}</span>
            </div>
          </div>
          
          <div className="format-examples">
            <h4>{t('settings.examples')}</h4>
            <div className="examples-list">
              <div className="example-item">
                <span className="example-label">{t('settings.noDecimals')}:</span>
                <span className="example-value">{formatNumber(1234567, 0)}</span>
              </div>
              <div className="example-item">
                <span className="example-label">{t('settings.oneDecimal')}:</span>
                <span className="example-value">{formatNumber(1234567.8, 1)}</span>
              </div>
              <div className="example-item">
                <span className="example-label">{t('settings.twoDecimals')}:</span>
                <span className="example-value">{formatNumber(1234567.89, 2)}</span>
              </div>
            </div>
          </div>
          
          <div className="format-interactive">
            <h4>{t('settings.tryIt')}</h4>
            <div className="interactive-input">
              <label htmlFor="number">{t('settings.enterNumber')}:</label>
              <input
                id="number"
                type="number"
                value={number}
                onChange={(e) => setNumber(parseFloat(e.target.value) || 0)}
                step="0.01"
              />
            </div>
            <div className="interactive-result">
              <span className="result-label">{t('settings.formattedNumber')}:</span>
              <span className="result-value">{formatNumber(number, 2)}</span>
            </div>
          </div>
        </div>
        
        <div className="format-note">
          <div className="note-icon">
            <i className="fas fa-info-circle"></i>
          </div>
          <div className="note-content">
            <h4>{t('settings.formatNote')}</h4>
            <p>{t('settings.formatNoteDescription')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormatSettings;
