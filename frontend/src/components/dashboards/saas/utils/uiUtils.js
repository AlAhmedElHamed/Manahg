/**
 * UI Utilities for SaaS Dashboard Components
 * 
 * This file contains shared UI utilities and standardized approaches for
 * SaaS dashboard components to ensure consistency and avoid duplication.
 */

import React from 'react';
import { Box, Typography, Skeleton, Alert, CircularProgress, Button, AlertTitle } from '@mui/material';
import { useTranslation } from 'react-i18next';

/**
 * Creates a standardized loading state for SaaS dashboard components
 * 
 * @param {string} componentName - Name of the component for translation key
 * @param {number} height - Height of the loading skeleton
 * @returns {JSX.Element} - Loading state component
 */
export const DashboardLoadingState = React.memo(({ componentName = 'component', height = 400 }) => {
  const { t } = useTranslation('common');
  
  return (
    <Box sx={{ width: '100%', p: 3, textAlign: 'center' }}>
      <CircularProgress size={40} sx={{ mb: 2 }} />
      <Typography variant="h6" gutterBottom>
        {t('loading.title', { component: t(`components.${componentName}`) })}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t('loading.description')}
      </Typography>
      <Box sx={{ mt: 3 }}>
        <Skeleton variant="rectangular" height={height} animation="wave" />
      </Box>
    </Box>
  );
});

/**
 * Creates a standardized error state for SaaS dashboard components
 * 
 * @param {string} error - Error message
 * @param {Function} retryFn - Function to retry the operation
 * @param {string} componentName - Name of the component for translation key
 * @returns {JSX.Element} - Error state component
 */
export const DashboardErrorState = React.memo(({ error, retryFn, componentName = 'component' }) => {
  const { t } = useTranslation('common');
  
  return (
    <Box sx={{ width: '100%', p: 3 }}>
      <Alert 
        severity="error" 
        action={
          retryFn && (
            <Button color="inherit" size="small" onClick={retryFn}>
              {t('retry')}
            </Button>
          )
        }
      >
        <AlertTitle>{t('error.title', { component: t(`components.${componentName}`) })}</AlertTitle>
        {error?.message || error || t('error.generic')}
      </Alert>
    </Box>
  );
});

/**
 * Creates a standardized empty state for SaaS dashboard components
 * 
 * @param {string} message - Empty state message
 * @param {string} componentName - Name of the component for translation key
 * @param {JSX.Element} icon - Icon to display
 * @param {Function} actionFn - Function to call when action button is clicked
 * @param {string} actionLabel - Label for the action button
 * @returns {JSX.Element} - Empty state component
 */
export const DashboardEmptyState = React.memo(({ 
  message, 
  componentName = 'component', 
  icon: Icon,
  actionFn,
  actionLabel
}) => {
  const { t } = useTranslation('common');
  
  return (
    <Box sx={{ 
      width: '100%', 
      p: 5, 
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 300
    }}>
      {Icon && <Icon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />}
      <Typography variant="h6" gutterBottom>
        {message || t('empty.title', { component: t(`components.${componentName}`) })}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {t('empty.description', { component: t(`components.${componentName}`) })}
      </Typography>
      {actionFn && (
        <Button 
          variant="contained" 
          onClick={actionFn}
        >
          {actionLabel || t('empty.action')}
        </Button>
      )}
    </Box>
  );
});

/**
 * Standardizes chart options for consistency across dashboard
 * 
 * @param {Object} options - Custom chart options
 * @param {string} chartType - Type of chart ('line', 'bar', 'pie', etc.)
 * @returns {Object} - Standardized chart options
 */
export const getStandardChartOptions = (options = {}, chartType = 'line') => {
  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleFont: {
          size: 13
        },
        bodyFont: {
          size: 12
        },
        padding: 10,
        cornerRadius: 4,
        displayColors: true
      }
    }
  };
  
  // Chart-specific options
  const chartOptions = {
    line: {
      scales: {
        x: {
          grid: {
            display: false
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            borderDash: [2, 2]
          }
        }
      },
      elements: {
        line: {
          tension: 0.4
        },
        point: {
          radius: 3,
          hoverRadius: 5
        }
      }
    },
    bar: {
      scales: {
        x: {
          grid: {
            display: false
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            borderDash: [2, 2]
          }
        }
      },
      barPercentage: 0.7,
      categoryPercentage: 0.7
    },
    pie: {
      cutout: '0%'
    },
    doughnut: {
      cutout: '60%'
    }
  };
  
  return {
    ...baseOptions,
    ...(chartOptions[chartType] || {}),
    ...options
  };
};

/**
 * Standardizes chart colors for consistency
 * 
 * @param {number} index - Index of the dataset
 * @param {number} opacity - Opacity of the color (0-1)
 * @returns {string} - Color in rgba format
 */
export const getChartColor = (index = 0, opacity = 1) => {
  const colors = [
    `rgba(63, 81, 181, ${opacity})`,   // Primary blue
    `rgba(76, 175, 80, ${opacity})`,   // Success green
    `rgba(255, 152, 0, ${opacity})`,   // Warning orange
    `rgba(244, 67, 54, ${opacity})`,   // Error red
    `rgba(156, 39, 176, ${opacity})`,  // Purple
    `rgba(0, 188, 212, ${opacity})`,   // Cyan
    `rgba(233, 30, 99, ${opacity})`,   // Pink
    `rgba(121, 85, 72, ${opacity})`,   // Brown
    `rgba(96, 125, 139, ${opacity})`,  // Blue grey
    `rgba(255, 235, 59, ${opacity})`   // Yellow
  ];
  
  return colors[index % colors.length];
};

/**
 * Standardizes status colors for consistency
 * 
 * @param {string} status - Status string
 * @returns {string} - Color for the status
 */
export const getStatusColor = (status) => {
  const statusMap = {
    active: 'success',
    inactive: 'error',
    pending: 'warning',
    suspended: 'error',
    trial: 'info',
    expired: 'error',
    cancelled: 'error',
    paid: 'success',
    unpaid: 'error',
    overdue: 'warning',
    completed: 'success',
    processing: 'info',
    failed: 'error',
    healthy: 'success',
    warning: 'warning',
    critical: 'error',
    unknown: 'default'
  };
  
  return statusMap[status?.toLowerCase()] || 'default';
};

/**
 * Formats numbers for display with proper separators and decimals
 * 
 * @param {number} value - Number to format
 * @param {number} decimals - Number of decimal places
 * @param {string} currency - Currency symbol
 * @returns {string} - Formatted number
 */
export const formatNumber = (value, decimals = 0, currency = '') => {
  if (value === null || value === undefined) return '-';
  
  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  
  return currency ? `${currency}${formatter.format(value)}` : formatter.format(value);
};

/**
 * Formats percentage values for display
 * 
 * @param {number} value - Percentage value (0-100)
 * @param {number} decimals - Number of decimal places
 * @returns {string} - Formatted percentage
 */
export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined) return '-';
  return `${formatNumber(value, decimals)}%`;
};

/**
 * Formats date values for display
 * 
 * @param {string|Date} date - Date to format
 * @param {string} format - Format type ('short', 'long', 'relative')
 * @returns {string} - Formatted date
 */
export const formatDate = (date, format = 'short') => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  switch (format) {
    case 'long':
      return dateObj.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    case 'medium':
      return dateObj.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    case 'time':
      return dateObj.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit'
      });
    case 'relative':
      const now = new Date();
      const diffMs = now - dateObj;
      const diffSec = Math.round(diffMs / 1000);
      const diffMin = Math.round(diffSec / 60);
      const diffHour = Math.round(diffMin / 60);
      const diffDay = Math.round(diffHour / 24);
      const diffMonth = Math.round(diffDay / 30);
      const diffYear = Math.round(diffMonth / 12);
      
      if (diffSec < 60) {
        return 'just now';
      } else if (diffMin < 60) {
        return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
      } else if (diffHour < 24) {
        return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
      } else if (diffDay < 30) {
        return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;
      } else if (diffMonth < 12) {
        return `${diffMonth} month${diffMonth !== 1 ? 's' : ''} ago`;
      } else {
        return `${diffYear} year${diffYear !== 1 ? 's' : ''} ago`;
      }
    case 'short':
    default:
      return dateObj.toLocaleDateString();
  }
};

/**
 * Formats currency values for display
 * 
 * @param {number} value - Value to format
 * @param {string} currencyCode - Currency code (USD, EUR, etc.)
 * @param {number} decimals - Number of decimal places
 * @returns {string} - Formatted currency value
 */
export const formatCurrency = (value, currencyCode = 'USD', decimals = 2) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '';
  }
  
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  } catch (error) {
    // Fallback if Intl is not supported
    return `${currencyCode} ${value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  }
};
