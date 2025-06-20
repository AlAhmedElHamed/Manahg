import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
 


const AnalyticsFilter = ({ onFilterChange, initialFilters = {} }) => {
  const { t } = useTranslation('courses');
  
  const [filters, setFilters] = useState({
    timeRange: initialFilters.timeRange || '30d',
    category: initialFilters.category || 'all',
    ...initialFilters
  });
  
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };
  
  // Available time ranges
  const timeRanges = [
    { id: '7d', name: t('analytics.last7Days') },
    { id: '30d', name: t('analytics.last30Days') },
    { id: '90d', name: t('analytics.last90Days') },
    { id: '6m', name: t('analytics.last6Months') },
    { id: '1y', name: t('analytics.lastYear') },
    { id: 'custom', name: t('analytics.customRange') }
  ];
  
  // Available categories
  const categories = [
    { id: 'all', name: t('analytics.allCategories') },
    { id: 'programming', name: t('categories.programming') },
    { id: 'design', name: t('categories.design') },
    { id: 'business', name: t('categories.business') },
    { id: 'marketing', name: t('categories.marketing') },
    { id: 'personal', name: t('categories.personalDevelopment') }
  ];
  
  return (
    <div className="analytics-filter" style={{ 
      display: 'flex', 
      flexWrap: 'wrap',
      gap: '15px',
      padding: '15px',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px',
      marginBottom: '20px'
    }}>
      <div className="filter-group">
        <label htmlFor="timeRange" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
          {t('analytics.timeRange')}
        </label>
        <select
          id="timeRange"
          value={filters.timeRange}
          onChange={(e) => handleFilterChange('timeRange', e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ced4da', minWidth: '150px' }}
        >
          {timeRanges.map(range => (
            <option key={range.value} value={range.value}>{range.label}</option>
          ))}
        </select>
      </div>
      
      <div className="filter-group">
        <label htmlFor="category" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
          {t('analytics.category')}
        </label>
        <select
          id="category"
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ced4da', minWidth: '150px' }}
        >
          {categories.map(category => (
            <option key={category.value} value={category.value}>{category.label}</option>
          ))}
        </select>
      </div>
      
      <div className="filter-group">
        <label htmlFor="compareWith" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
          {t('analytics.compareWith')}
        </label>
        <select
          id="compareWith"
          value={filters.compareWith || 'none'}
          onChange={(e) => handleFilterChange('compareWith', e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ced4da', minWidth: '150px' }}
        >
          <option value="none">{t('analytics.noComparison')}</option>
          <option value="previousPeriod">{t('analytics.previousPeriod')}</option>
          <option value="previousYear">{t('analytics.previousYear')}</option>
        </select>
      </div>
      
      <div className="filter-actions" style={{ display: 'flex', alignItems: 'flex-end', marginLeft: 'auto' }}>
        <button
          onClick={() => {
            const defaultFilters = { timeRange: '30d', category: 'all', compareWith: 'none' };
            setFilters(defaultFilters);
            onFilterChange(defaultFilters);
          }}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#f8f9fa', 
            border: '1px solid #ced4da',
            borderRadius: '4px',
            marginRight: '10px',
            cursor: 'pointer'
          }}
        >
          {t('analytics.resetFilters')}
        </button>
        
        <button
          onClick={() => onFilterChange(filters)}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#007bff', 
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {t('analytics.applyFilters')}
        </button>
      </div>
    </div>
  );
};

export default AnalyticsFilter;

