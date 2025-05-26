import React, {useState, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import useFormatting from '../../../localization/useFormatting';

const DataExport = ({ analyticsData }) => {
  const { t } = useTranslation();
  const { formatDate } = useFormatting();
  
  const [exportConfig, setExportConfig] = useState({
    dataType: 'sales',
    format: 'csv',
    timeRange: '30d',
    includeHeaders: true
  });
  
  // Available data types for export
  const dataTypes = [
    { value: 'sales', label: t('analytics.salesAndRevenue') },
    { value: 'engagement', label: t('analytics.studentEngagement') },
    { value: 'funnels', label: t('analytics.funnelConversion') },
    { value: 'courses', label: t('analytics.coursePerformance') },
    { value: 'students', label: t('analytics.studentData') },
    { value: 'all', label: t('analytics.allData') }
  ];
  
  // Available export formats
  const exportFormats = [
    { value: 'csv', label: 'CSV' },
    { value: 'json', label: 'JSON' },
    { value: 'excel', label: 'Excel' }
  ];
  
  // Available time ranges
  const timeRanges = [
    { value: '7d', label: t('analytics.last7Days') },
    { value: '30d', label: t('analytics.last30Days') },
    { value: '90d', label: t('analytics.last90Days') },
    { value: '6m', label: t('analytics.last6Months') },
    { value: '1y', label: t('analytics.lastYear') },
    { value: 'all', label: t('analytics.allTime') }
  ];
  
  // Handle input change
  const handleInputChange = (field, value) => {
    setExportConfig({ ...exportConfig, [field]: value });
  };
  
  // Get data for export based on configuration
  const getExportData = () => {
    let data;
    
    switch (exportConfig.dataType) {
      case 'sales':
        data = analyticsData.sales.dailyData;
        break;
      case 'engagement':
        data = analyticsData.engagement.dailyData;
        break;
      case 'funnels':
        data = analyticsData.funnels.funnels;
        break;
      case 'courses':
        data = analyticsData.courses;
        break;
      case 'students':
        data = analyticsData.students;
        break;
      case 'all':
        data = {
          sales: analyticsData.sales,
          engagement: analyticsData.engagement,
          funnels: analyticsData.funnels,
          courses: analyticsData.courses,
          students: analyticsData.students
        };
        break;
      default:
        data = [];
    }
    
    return data;
  };
  
  // Export data in the selected format
  const exportData = () => {
    const data = getExportData();
    
    if (!data || (Array.isArray(data) && data.length === 0)) {
      alert(t('analytics.noDataToExport'));
      return;
    }
    
    const timestamp = formatDate(new Date(), 'short').replace(/\//g, '-');
    const fileName = `coursefunnels_${exportConfig.dataType}_${timestamp}`;
    
    switch (exportConfig.format) {
      case 'csv':
        exportAsCSV(data, fileName);
        break;
      case 'json':
        exportAsJSON(data, fileName);
        break;
      case 'excel':
        alert(t('analytics.excelExportNotImplemented'));
        break;
      default:
        alert(t('analytics.unsupportedFormat'));
    }
  };
  
  // Export data as CSV
  const exportAsCSV = (data, fileName) => {
    if (!data) return;
    
    let csvContent = '';
    
    if (Array.isArray(data)) {
      // If data is an array, convert to CSV
      if (exportConfig.includeHeaders && data.length > 0) {
        csvContent += Object.keys(data[0]).join(',') + '\n';
      }
      
      csvContent += data.map(item => {
        return Object.values(item).map(value => {
          // Handle special cases for CSV formatting
          if (value === null || value === undefined) {
            return '';
          } else if (typeof value === 'object') {
            return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
          } else {
            return `"${String(value).replace(/"/g, '""')}"`;
          }
        }).join(',');
      }).join('\n');
    } else {
      // If data is an object, convert to CSV with nested structure
      csvContent = 'Data Type,Key,Value\n';
      
      const flattenObject = (obj, prefix = '') => {
        Object.keys(obj).forEach(key => {
          const value = obj[key];
          const newKey = prefix ? `${prefix}.${key}` : key;
          
          if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            flattenObject(value, newKey);
          } else {
            csvContent += `"${exportConfig.dataType}","${newKey}","${String(value).replace(/"/g, '""')}"\n`;
          }
        });
      };
      
      flattenObject(data);
    }
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileName}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // Export data as JSON
  const exportAsJSON = (data, fileName) => {
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileName}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="data-export">
      <h3>{t('analytics.dataExport')}</h3>
      
      <div className="export-config" style={{ 
        backgroundColor: '#f8f9fa',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <div className="config-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '15px' }}>
          <div className="config-group" style={{ flex: '1 1 200px' }}>
            <label htmlFor="data-type" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.dataToExport')}
            </label>
            <select
              id="data-type"
              value={exportConfig.dataType}
              onChange={(e) => handleInputChange('dataType', e.target.value)}
              style={{ 
                width: '100%',
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ced4da'
              }}
            >
              {dataTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          
          <div className="config-group" style={{ flex: '1 1 200px' }}>
            <label htmlFor="export-format" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.exportFormat')}
            </label>
            <select
              id="export-format"
              value={exportConfig.format}
              onChange={(e) => handleInputChange('format', e.target.value)}
              style={{ 
                width: '100%',
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ced4da'
              }}
            >
              {exportFormats.map(format => (
                <option key={format.value} value={format.value}>{format.label}</option>
              ))}
            </select>
          </div>
          
          <div className="config-group" style={{ flex: '1 1 200px' }}>
            <label htmlFor="time-range" style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>
              {t('analytics.timeRange')}
            </label>
            <select
              id="time-range"
              value={exportConfig.timeRange}
              onChange={(e) => handleInputChange('timeRange', e.target.value)}
              style={{ 
                width: '100%',
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ced4da'
              }}
            >
              {timeRanges.map(range => (
                <option key={range.value} value={range.value}>{range.label}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="config-row" style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
          <div className="config-group" style={{ display: 'flex', alignItems: 'center' }}>
            <input
              id="include-headers"
              type="checkbox"
              checked={exportConfig.includeHeaders}
              onChange={(e) => handleInputChange('includeHeaders', e.target.checked)}
              style={{ marginRight: '8px' }}
            />
            <label htmlFor="include-headers">
              {t('analytics.includeHeaders')}
            </label>
          </div>
        </div>
        
        <div className="export-actions" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
          <button
            onClick={exportData}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: '#28a745', 
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            {t('analytics.exportData')}
          </button>
        </div>
      </div>
      
      <div className="export-info" style={{ 
        backgroundColor: '#e9f5ff',
        padding: '15px',
        borderRadius: '8px',
        borderLeft: '4px solid #007bff'
      }}>
        <h4 style={{ margin: '0 0 10px', color: '#007bff' }}>{t('analytics.exportInformation')}</h4>
        <ul style={{ margin: '0', paddingLeft: '20px' }}>
          <li>{t('analytics.exportInfo1')}</li>
          <li>{t('analytics.exportInfo2')}</li>
          <li>{t('analytics.exportInfo3')}</li>
          <li>{t('analytics.exportInfo4')}</li>
        </ul>
      </div>
    </div>
  );
};

export default DataExport;
