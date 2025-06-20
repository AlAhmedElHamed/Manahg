import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import './GeoMap.css';

/**
 * Component for rendering a geographic distribution map
 * Note: In a real application, you would use a mapping library like react-simple-maps or Google Maps
 * This is a simplified placeholder implementation
 */
const GeoMap = ({ data }) => {
  const { t } = useTranslation('courses');
  
  // Calculate total values for percentages
  const totalClicks = data.reduce((sum, item) => sum + item.clicks, 0);
  const totalConversions = data.reduce((sum, item) => sum + item.conversions, 0);
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  
  // Calculate percentages for each country
  const countriesWithPercentages = data.map(country => ({
    ...country,
    clicksPercentage: (country.clicks / totalClicks) * 100,
    conversionsPercentage: (country.conversions / totalConversions) * 100,
    revenuePercentage: (country.revenue / totalRevenue) * 100
  }));
  
  return (
    <div className="geo-map">
      <div className="map-placeholder">
        <i className="fas fa-globe-americas"></i>
        <p>{t('affiliate.interactiveMapPlaceholder')}</p>
      </div>
      
      <div className="country-bars">
        {countriesWithPercentages.map((country, index) => (
          <div key={index} className="country-bar">
            <div className="country-name">{country.country}</div>
            <div className="bar-container">
              <div 
                className="bar"
                style={{ width: `${country.revenuePercentage}%` }}
              ></div>
            </div>
            <div className="country-percentage">{country.revenuePercentage.toFixed(1)}%</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GeoMap;

