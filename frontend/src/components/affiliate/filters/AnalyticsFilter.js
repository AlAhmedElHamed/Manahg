import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './AnalyticsFilter.css';

/**
 * Component for filtering analytics data
 */
const AnalyticsFilter = ({
  dateRange,
  campaignFilter,
  productFilter,
  onDateRangeChange,
  onCampaignFilterChange,
  onProductFilterChange
}) => {
  const { t } = useTranslation('courses');
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  
  // Toggle filter visibility
  const toggleFilter = () => {
    setIsFilterExpanded(!isFilterExpanded);
  };
  
  // Handle date range change
  const handleDateRangeChange = (e) => {
    onDateRangeChange(e.target.value);
  };
  
  // Handle campaign filter change
  const handleCampaignFilterChange = (e) => {
    onCampaignFilterChange(e.target.value);
  };
  
  // Handle product filter change
  const handleProductFilterChange = (e) => {
    onProductFilterChange(e.target.value);
  };
  
  return (
    <div className="analytics-filter">
      <button 
        className="filter-toggle-btn"
        onClick={toggleFilter}
      >
        <i className="fas fa-filter"></i>
        {t('affiliate.filters')}
        <i className={`fas fa-chevron-${isFilterExpanded ? 'up' : 'down'}`}></i>
      </button>
      
      <div className={`filter-content ${isFilterExpanded ? 'expanded' : ''}`}>
        <div className="filter-row">
          <div className="filter-group">
            <label htmlFor="dateRange">{t('affiliate.dateRange')}</label>
            <select 
              id="dateRange" 
              value={dateRange}
              onChange={handleDateRangeChange}
            >
              <option value="today">{t('affiliate.today')}</option>
              <option value="yesterday">{t('affiliate.yesterday')}</option>
              <option value="week">{t('affiliate.thisWeek')}</option>
              <option value="month">{t('affiliate.thisMonth')}</option>
              <option value="quarter">{t('affiliate.thisQuarter')}</option>
              <option value="year">{t('affiliate.thisYear')}</option>
              <option value="custom">{t('affiliate.customRange')}</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label htmlFor="campaignFilter">{t('affiliate.campaign')}</label>
            <select 
              id="campaignFilter" 
              value={campaignFilter}
              onChange={handleCampaignFilterChange}
            >
              <option value="all">{t('affiliate.allCampaigns')}</option>
              <option value="blog_post">{t('affiliate.blogPost')}</option>
              <option value="youtube">{t('affiliate.youtube')}</option>
              <option value="social_media">{t('affiliate.socialMedia')}</option>
              <option value="newsletter">{t('affiliate.newsletter')}</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label htmlFor="productFilter">{t('affiliate.product')}</label>
            <select 
              id="productFilter" 
              value={productFilter}
              onChange={handleProductFilterChange}
            >
              <option value="all">{t('affiliate.allProducts')}</option>
              <option value="prod1">{t('affiliate.javascriptMasterclass')}</option>
              <option value="prod2">{t('affiliate.reactAdvanced')}</option>
              <option value="prod3">{t('affiliate.pythonDataScience')}</option>
              <option value="prod4">{t('affiliate.frontendBundle')}</option>
              <option value="prod5">{t('affiliate.uxDesign')}</option>
            </select>
          </div>
        </div>
        
        <div className="filter-actions">
          <button className="btn btn-primary apply-filter-btn">
            <i className="fas fa-check"></i>
            {t('affiliate.applyFilters')}
          </button>
          
          <button className="btn btn-secondary reset-filter-btn">
            <i className="fas fa-undo"></i>
            {t('affiliate.resetFilters')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsFilter;

