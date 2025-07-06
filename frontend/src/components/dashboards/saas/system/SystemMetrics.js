import React from 'react';
import { Card, CardContent, Typography, Box, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import StorageIcon from '@mui/icons-material/Storage';
import MemoryIcon from '@mui/icons-material/Memory';
import NetworkCheckIcon from '@mui/icons-material/NetworkCheck';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { DashboardLoadingState, DashboardErrorState, formatNumber, formatPercentage } from '../utils/uiUtils';

// Component to display system metrics
const SystemMetrics = ({ metrics, loading, error }) => {
  const { t } = useTranslation('system');

  // Using shared formatters from uiUtils.js
  
  // Format memory size for display
  const formatMemorySize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    else if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    else if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    else return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };
  
  if (loading) {
    return <DashboardLoadingState componentName="systemMetrics" height={200} />;
  }
  
  if (error) {
    return <DashboardErrorState error={error} componentName="systemMetrics" />;
  }
  
  if (!metrics) return null;
  
  return (
    <Grid container spacing={3}>
      {/* CPU Usage */}
      <Grid item xs={12} md={6} lg={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={1}>
              <MemoryIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.system.cpuUsage')}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h4">{formatPercentage(metrics.cpuUsage)}</Typography>
              <Box display="flex" alignItems="center" sx={{
                color: metrics.cpuTrend > 0 ? 'warning.main' : 'success.main'
              }}>
                {metrics.cpuTrend > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                <Typography variant="body2" sx={{ ml: 0.5 }}>
                  {Math.abs(metrics.cpuTrend)}%
                </Typography>
              </Box>
            </Box>
            <Typography variant="caption" color="textSecondary">
              {t('saas.system.cores')}: {metrics.cpuCores}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      
      {/* Memory Usage */}
      <Grid item xs={12} md={6} lg={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={1}>
              <StorageIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.system.memoryUsage')}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h4">{formatPercentage(metrics.memoryUsage)}</Typography>
              <Box display="flex" alignItems="center" sx={{
                color: metrics.memoryTrend > 0 ? 'warning.main' : 'success.main'
              }}>
                {metrics.memoryTrend > 0 ? <TrendingUpIcon /> : <TrendingDownIcon />}
                <Typography variant="body2" sx={{ ml: 0.5 }}>
                  {Math.abs(metrics.memoryTrend)}%
                </Typography>
              </Box>
            </Box>
            <Typography variant="caption" color="textSecondary">
              {formatMemorySize(metrics.memoryUsed)} / {formatMemorySize(metrics.memoryTotal)}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      
      {/* Disk Usage */}
      <Grid item xs={12} md={6} lg={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={1}>
              <StorageIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.system.diskUsage')}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h4">{formatPercentage(metrics.diskUsage)}</Typography>
              <Box sx={{ 
                backgroundColor: metrics.diskUsage > 80 ? 'warning.light' : 'success.light', 
                color: metrics.diskUsage > 80 ? 'warning.contrastText' : 'success.contrastText',
                px: 1,
                py: 0.5,
                borderRadius: 1
              }}>
                <Typography variant="body2">
                  {metrics.diskUsage > 80 ? t('saas.system.warning') : t('saas.system.ok')}
                </Typography>
              </Box>
            </Box>
            <Typography variant="caption" color="textSecondary">
              {formatMemorySize(metrics.diskUsed)} / {formatMemorySize(metrics.diskTotal)}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      
      {/* Network Traffic */}
      <Grid item xs={12} md={6} lg={3}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={1}>
              <NetworkCheckIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="subtitle2" color="textSecondary">
                {t('saas.system.networkTraffic')}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="h4">{formatMemorySize(metrics.networkTraffic)}/s</Typography>
              <AccessTimeIcon color="primary" />
            </Box>
            <Typography variant="caption" color="textSecondary">
              {t('saas.system.requests')}: {formatNumber(metrics.requestsPerMinute)} {t('saas.system.perMinute')}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default SystemMetrics;
