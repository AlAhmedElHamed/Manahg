import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import './TranslationStats.css';

const TranslationStats = ({ stats, languages, onSelectLanguage }) => {
  const { t } = useTranslation('admin');
  
  // Sort languages by completion percentage (descending)
  const sortedStats = [...stats].sort((a, b) => {
    // Reference language (usually English) always first
    if (a.isReference) return -1;
    if (b.isReference) return 1;
    
    // Then sort by completion percentage
    return b.completionPercentage - a.completionPercentage;
  });
  
  // Get language details by code
  const getLanguageDetails = (code) => {
    return languages.find(lang => lang.code === code) || { name: code, flag: '🏳️' };
  };
  
  // Format percentage
  const formatPercentage = (percentage) => {
    return `${Math.round(percentage)}%`;
  };
  
  // Get status class based on completion percentage
  const getStatusClass = (percentage) => {
    if (percentage >= 90) return 'status-excellent';
    if (percentage >= 70) return 'status-good';
    if (percentage >= 40) return 'status-fair';
    return 'status-poor';
  };
  
  // Get status text based on completion percentage
  const getStatusText = (percentage) => {
    if (percentage >= 90) return t('admin.statusExcellent');
    if (percentage >= 70) return t('admin.statusGood');
    if (percentage >= 40) return t('admin.statusFair');
    return t('admin.statusPoor');
  };
  
  return (
    <div className="translation-stats">
      <div className="stats-header">
        <h2>{t('admin.translationStatistics')}</h2>
        <p className="stats-description">
          {t('admin.translationStatisticsDescription')}
        </p>
      </div>
      
      <div className="stats-overview">
        <div className="stats-card total-languages">
          <div className="card-value">{languages.length}</div>
          <div className="card-label">{t('admin.totalLanguages')}</div>
        </div>
        
        <div className="stats-card reference-language">
          <div className="card-value">
            {getLanguageDetails('en').flag} {getLanguageDetails('en').name}
          </div>
          <div className="card-label">{t('admin.referenceLanguage')}</div>
        </div>
        
        <div className="stats-card total-keys">
          <div className="card-value">
            {stats.find(s => s.isReference)?.totalKeys || 0}
          </div>
          <div className="card-label">{t('admin.totalTranslationKeys')}</div>
        </div>
      </div>
      
      <div className="language-stats-table">
        <div className="table-header">
          <div className="header-cell language-cell">{t('admin.language')}</div>
          <div className="header-cell progress-cell">{t('admin.progress')}</div>
          <div className="header-cell keys-cell">{t('admin.translatedKeys')}</div>
          <div className="header-cell status-cell">{t('admin.status')}</div>
          <div className="header-cell actions-cell">{t('admin.actions')}</div>
        </div>
        
        <div className="table-body">
          {sortedStats.map((stat) => {
            const language = getLanguageDetails(stat.languageCode);
            return (
              <div key={stat.languageCode} className="table-row">
                <div className="table-cell language-cell">
                  <div className="language-flag">{language.flag}</div>
                  <div className="language-details">
                    <div className="language-name">{language.name}</div>
                    <div className="language-code">{stat.languageCode}</div>
                  </div>
                  {stat.isReference && (
                    <div className="reference-badge">
                      {t('admin.reference')}
                    </div>
                  )}
                </div>
                
                <div className="table-cell progress-cell">
                  <div className="progress-bar-container">
                    <div 
                      className={`progress-bar ${getStatusClass(stat.completionPercentage)}`}
                      style={{ width: `${stat.completionPercentage}%` }}
                    ></div>
                  </div>
                  <div className="progress-text">
                    {formatPercentage(stat.completionPercentage)}
                  </div>
                </div>
                
                <div className="table-cell keys-cell">
                  <div className="keys-count">
                    {stat.translatedKeys} / {stat.totalKeys}
                  </div>
                  {stat.missingKeys > 0 && (
                    <div className="missing-keys">
                      {t('admin.missingKeys', { count: stat.missingKeys })}
                    </div>
                  )}
                </div>
                
                <div className="table-cell status-cell">
                  <div className={`status-badge ${getStatusClass(stat.completionPercentage)}`}>
                    {getStatusText(stat.completionPercentage)}
                  </div>
                </div>
                
                <div className="table-cell actions-cell">
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => onSelectLanguage(stat.languageCode)}
                  >
                    {t('admin.edit')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="stats-note">
        <div className="note-icon">
          <i className="fas fa-lightbulb"></i>
        </div>
        <div className="note-content">
          <h4>{t('admin.translationTip')}</h4>
          <p>{t('admin.translationTipContent')}</p>
        </div>
      </div>
    </div>
  );
};

TranslationStats.propTypes = {
  stats: PropTypes.arrayOf(
    PropTypes.shape({
      languageCode: PropTypes.string.isRequired,
      totalKeys: PropTypes.number.isRequired,
      translatedKeys: PropTypes.number.isRequired,
      missingKeys: PropTypes.number.isRequired,
      completionPercentage: PropTypes.number.isRequired,
      isReference: PropTypes.bool.isRequired
    })
  ).isRequired,
  languages: PropTypes.arrayOf(
    PropTypes.shape({
      code: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      flag: PropTypes.string.isRequired
    })
  ).isRequired,
  onSelectLanguage: PropTypes.func.isRequired
};

export default TranslationStats;

