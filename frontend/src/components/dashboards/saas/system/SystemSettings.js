import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Box, Typography, Tabs, Tab, Button, 
  Grid, Card, CardContent, Divider
} from '@mui/material';
import { useAuth } from '../../../../contexts/AuthContext';
import SystemMetrics from './SystemMetrics';
import SystemConfig from './SystemConfig';
import SettingsIcon from '@mui/icons-material/Settings';
import SpeedIcon from '@mui/icons-material/Speed';
import StorageIcon from '@mui/icons-material/Storage';
import BackupIcon from '@mui/icons-material/Backup';
import RestoreIcon from '@mui/icons-material/Restore';
import HistoryIcon from '@mui/icons-material/History';
import { LineChart } from '../../../common/charts';
import { DashboardLoadingState, DashboardErrorState, getStandardChartOptions, formatNumber, formatPercentage } from '../utils/uiUtils';
import { useDataFetching, createSystemService } from '../utils/apiUtils';

// SystemSettings component for the SaaS dashboard
const SystemSettings = () => {
  const [activeTab, setActiveTab] = useState('metrics');
  
  const { t } = useTranslation('system');
  const { user } = useAuth();

  // Use our shared data fetching hook with the system service
  const systemService = createSystemService();
  
  const fetchSystemDataFn = () => {
    // Call the actual system service
    return systemService.getMetrics();
    
    // Fallback to mock data if needed during development
    // return new Promise((resolve) => {
    //   setTimeout(() => {
    //     resolve(getMockSystemData());
    //   }, 800); // Simulate network delay
    // });
  };
  
  const { data: systemData, loading, error, refetch: refreshSystemData } = useDataFetching(
    fetchSystemDataFn, 
    [], 
    true
  );
  
  // Generate mock data for development and testing
  const getMockSystemData = () => {
    return {
      metrics: {
        cpuUsage: 42.5,
        cpuTrend: -2.3,
        cpuCores: 8,
        memoryUsage: 68.2,
        memoryTrend: 1.5,
        memoryUsed: 13.8 * 1024 * 1024 * 1024,
        memoryTotal: 20.2 * 1024 * 1024 * 1024,
        diskUsage: 72.4,
        diskUsed: 856 * 1024 * 1024 * 1024,
        diskTotal: 1.2 * 1024 * 1024 * 1024 * 1024,
        networkTraffic: 12.5 * 1024 * 1024,
        requestsPerMinute: 1250,
        uptimeHours: 720,
        lastRestart: '2023-06-15T08:30:00Z',
        activeConnections: 156,
        activeUsers: 1842,
        activeTenants: 142,
        historicalMetrics: {
          cpu: [
            { time: '00:00', value: 38.2 },
            { time: '01:00', value: 35.8 },
            { time: '02:00', value: 32.4 },
            { time: '03:00', value: 30.1 },
            { time: '04:00', value: 28.5 },
            { time: '05:00', value: 27.9 },
            { time: '06:00', value: 29.8 },
            { time: '07:00', value: 34.5 },
            { time: '08:00', value: 42.1 },
            { time: '09:00', value: 48.7 },
            { time: '10:00', value: 52.3 },
            { time: '11:00', value: 54.8 },
            { time: '12:00', value: 56.2 },
            { time: '13:00', value: 55.7 },
            { time: '14:00', value: 53.9 },
            { time: '15:00', value: 51.2 },
            { time: '16:00', value: 49.8 },
            { time: '17:00', value: 47.5 },
            { time: '18:00', value: 45.2 },
            { time: '19:00', value: 44.8 },
            { time: '20:00', value: 43.5 },
            { time: '21:00', value: 42.9 },
            { time: '22:00', value: 42.3 },
            { time: '23:00', value: 42.5 }
          ],
          memory: [
            { time: '00:00', value: 65.2 },
            { time: '01:00', value: 64.8 },
            { time: '02:00', value: 64.4 },
            { time: '03:00', value: 64.1 },
            { time: '04:00', value: 63.9 },
            { time: '05:00', value: 63.7 },
            { time: '06:00', value: 63.8 },
            { time: '07:00', value: 64.2 },
            { time: '08:00', value: 65.1 },
            { time: '09:00', value: 66.3 },
            { time: '10:00', value: 67.2 },
            { time: '11:00', value: 67.8 },
            { time: '12:00', value: 68.2 },
            { time: '13:00', value: 68.1 },
            { time: '14:00', value: 67.9 },
            { time: '15:00', value: 67.5 },
            { time: '16:00', value: 67.2 },
            { time: '17:00', value: 66.8 },
            { time: '18:00', value: 66.5 },
            { time: '19:00', value: 66.2 },
            { time: '20:00', value: 65.9 },
            { time: '21:00', value: 65.7 },
            { time: '22:00', value: 65.4 },
            { time: '23:00', value: 65.2 }
          ],
          requests: [
            { time: '00:00', value: 850 },
            { time: '01:00', value: 720 },
            { time: '02:00', value: 580 },
            { time: '03:00', value: 450 },
            { time: '04:00', value: 380 },
            { time: '05:00', value: 420 },
            { time: '06:00', value: 580 },
            { time: '07:00', value: 780 },
            { time: '08:00', value: 950 },
            { time: '09:00', value: 1120 },
            { time: '10:00', value: 1250 },
            { time: '11:00', value: 1320 },
            { time: '12:00', value: 1280 },
            { time: '13:00', value: 1220 },
            { time: '14:00', value: 1180 },
            { time: '15:00', value: 1150 },
            { time: '16:00', value: 1080 },
            { time: '17:00', value: 980 },
            { time: '18:00', value: 920 },
            { time: '19:00', value: 880 },
            { time: '20:00', value: 850 },
            { time: '21:00', value: 820 },
            { time: '22:00', value: 780 },
            { time: '23:00', value: 750 }
          ]
        }
      },
      config: {
        systemName: 'CourseFunnels SaaS Platform',
        environment: 'production',
        defaultLanguage: 'en-US',
        defaultTimezone: 'UTC',
        maintenanceMode: false,
        debugMode: false,
        forceSSL: true,
        twoFactorAuth: true,
        sessionTimeout: 60,
        passwordPolicy: 'high',
        databaseHost: 'db.coursefunnels.com',
        databaseName: 'coursefunnels_prod',
        automaticBackups: true,
        backupFrequency: 24,
        enableAPI: true,
        requireAPIKey: true,
        apiRateLimit: 100,
        apiVersion: '1.0.0'
      },
      backups: [
        {
          id: 'backup-001',
          name: 'Daily Backup',
          date: '2023-07-04T00:00:00Z',
          size: 12.8 * 1024 * 1024 * 1024,
          type: 'Automatic',
          status: 'Completed'
        },
        {
          id: 'backup-002',
          name: 'Daily Backup',
          date: '2023-07-03T00:00:00Z',
          size: 12.5 * 1024 * 1024 * 1024,
          type: 'Automatic',
          status: 'Completed'
        },
        {
          id: 'backup-003',
          name: 'Pre-Update Backup',
          date: '2023-07-02T12:30:00Z',
          size: 12.4 * 1024 * 1024 * 1024,
          type: 'Manual',
          status: 'Completed'
        },
        {
          id: 'backup-004',
          name: 'Daily Backup',
          date: '2023-07-02T00:00:00Z',
          size: 12.3 * 1024 * 1024 * 1024,
          type: 'Automatic',
          status: 'Completed'
        },
        {
          id: 'backup-005',
          name: 'Daily Backup',
          date: '2023-07-01T00:00:00Z',
          size: 12.2 * 1024 * 1024 * 1024,
          type: 'Automatic',
          status: 'Completed'
        }
      ],
      logs: [
        {
          id: 'log-001',
          timestamp: '2023-07-04T15:42:18Z',
          level: 'INFO',
          message: 'System backup completed successfully',
          source: 'BackupService'
        },
        {
          id: 'log-002',
          timestamp: '2023-07-04T14:30:05Z',
          level: 'WARNING',
          message: 'High CPU usage detected (85%)',
          source: 'MonitoringService'
        },
        {
          id: 'log-003',
          timestamp: '2023-07-04T12:15:42Z',
          level: 'ERROR',
          message: 'Failed to connect to payment gateway',
          source: 'PaymentService'
        },
        {
          id: 'log-004',
          timestamp: '2023-07-04T10:08:23Z',
          level: 'INFO',
          message: 'New tenant registered: TechLearn Inc.',
          source: 'TenantService'
        },
        {
          id: 'log-005',
          timestamp: '2023-07-04T08:45:11Z',
          level: 'INFO',
          message: 'System update scheduled for 2023-07-10',
          source: 'UpdateService'
        }
      ]
    };
  };
  
  // No need for useEffect to fetch data as our useDataFetching hook handles this
  
  const handleTabChange = (_, newValue) => {
    setActiveTab(newValue);
  };
  
  // Handle config save
  const handleConfigSave = (configData) => {
    console.log('Saving config data:', configData);
    // In a real implementation, this would call the actual system service
    // await systemService.updateSystemConfig(configData);
    
    // Update local state
    setSystemData({
      ...systemData,
      config: configData
    });
  };
  
  // Format memory size for display
  const formatMemorySize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    else if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    else if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    else return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };
  
  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };
  
  // Render the metrics tab
  const renderMetricsTab = () => {
    if (!systemData || !systemData.metrics) return null;
    
    const { metrics } = systemData;
    
    return (
      <Box>
        <SystemMetrics metrics={metrics} loading={false} error={null} />
        
        <Box mt={4}>
          <Typography variant="h6" mb={2}>{t('saas.system.historicalMetrics')}</Typography>
          
          <Grid container spacing={3}>
            {/* CPU Usage History */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" mb={2}>{t('saas.system.cpuUsageHistory')}</Typography>
                  <Box height={300}>
                    <LineChart 
                      data={metrics.historicalMetrics.cpu}
                      xKey="time"
                      yKey="value"
                      color="#4caf50"
                      height={300}
                      xAxisLabel={t('saas.system.time')}
                      yAxisLabel={t('saas.system.percentage')}
                      valueFormatter={(value) => `${value}%`}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Memory Usage History */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" mb={2}>{t('saas.system.memoryUsageHistory')}</Typography>
                  <Box height={300}>
                    <LineChart 
                      data={metrics.historicalMetrics.memory}
                      xKey="time"
                      yKey="value"
                      color="#2196f3"
                      height={300}
                      xAxisLabel={t('saas.system.time')}
                      yAxisLabel={t('saas.system.percentage')}
                      valueFormatter={(value) => `${value}%`}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Request Rate History */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" mb={2}>{t('saas.system.requestRateHistory')}</Typography>
                  <Box height={300}>
                    <LineChart 
                      data={metrics.historicalMetrics.requests}
                      xKey="time"
                      yKey="value"
                      color="#9c27b0"
                      height={300}
                      xAxisLabel={t('saas.system.time')}
                      yAxisLabel={t('saas.system.requestsPerMinute')}
                      valueFormatter={(value) => value.toString()}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* System Info */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" mb={2}>{t('saas.system.systemInfo')}</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="textSecondary">{t('saas.system.uptime')}:</Typography>
                        <Typography variant="body2">{metrics.uptimeHours} {t('saas.system.hours')}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="textSecondary">{t('saas.system.lastRestart')}:</Typography>
                        <Typography variant="body2">{formatDate(metrics.lastRestart)}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="textSecondary">{t('saas.system.activeConnections')}:</Typography>
                        <Typography variant="body2">{metrics.activeConnections}</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="textSecondary">{t('saas.system.activeUsers')}:</Typography>
                        <Typography variant="body2">{metrics.activeUsers}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="textSecondary">{t('saas.system.activeTenants')}:</Typography>
                        <Typography variant="body2">{metrics.activeTenants}</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="textSecondary">{t('saas.system.totalStorage')}:</Typography>
                        <Typography variant="body2">{formatMemorySize(metrics.diskTotal)}</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </Box>
    );
  };
  
  // Render the configuration tab
  const renderConfigTab = () => {
    if (!systemData || !systemData.config) return null;
    
    return (
      <SystemConfig 
        config={systemData.config}
        onSave={handleConfigSave}
        loading={false}
        error={null}
      />
    );
  };
  
  // Render the backups tab
  const renderBackupsTab = () => {
    if (!systemData || !systemData.backups) return null;
    
    return (
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6">{t('saas.system.backups')}</Typography>
          <Box>
            <Button
              variant="outlined"
              startIcon={<RestoreIcon />}
              sx={{ mr: 2 }}
            >
              {t('saas.system.restoreBackup')}
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<BackupIcon />}
            >
              {t('saas.system.createBackup')}
            </Button>
          </Box>
        </Box>
        
        <Card>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.name')}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.date')}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.size')}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.type')}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.status')}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.actions')}
                </th>
              </tr>
            </thead>
            <tbody>
              {systemData.backups.map((backup) => (
                <tr key={backup.id}>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    {backup.name}
                  </td>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    {formatDate(backup.date)}
                  </td>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    {formatMemorySize(backup.size)}
                  </td>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    {backup.type}
                  </td>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    {backup.status}
                  </td>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    <Button size="small" variant="outlined" sx={{ mr: 1 }}>
                      {t('saas.system.download')}
                    </Button>
                    <Button size="small" variant="outlined" color="secondary">
                      {t('saas.system.delete')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Box>
    );
  };
  
  // Render the logs tab
  const renderLogsTab = () => {
    if (!systemData || !systemData.logs) return null;
    
    return (
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6">{t('saas.system.systemLogs')}</Typography>
          <Box>
            <Button
              variant="outlined"
              startIcon={<HistoryIcon />}
            >
              {t('saas.system.viewAllLogs')}
            </Button>
          </Box>
        </Box>
        
        <Card>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.timestamp')}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.level')}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.source')}
                </th>
                <th style={{ textAlign: 'left', padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                  {t('saas.system.message')}
                </th>
              </tr>
            </thead>
            <tbody>
              {systemData.logs.map((log) => (
                <tr key={log.id}>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    {formatDate(log.timestamp)}
                  </td>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      backgroundColor: 
                        log.level === 'ERROR' ? '#ffebee' : 
                        log.level === 'WARNING' ? '#fff8e1' : 
                        log.level === 'INFO' ? '#e8f5e9' : '#e3f2fd',
                      color: 
                        log.level === 'ERROR' ? '#d32f2f' : 
                        log.level === 'WARNING' ? '#f57c00' : 
                        log.level === 'INFO' ? '#388e3c' : '#1976d2',
                      fontWeight: 500,
                      fontSize: '0.75rem'
                    }}>
                      {log.level}
                    </span>
                  </td>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    {log.source}
                  </td>
                  <td style={{ padding: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                    {log.message}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Box>
    );
  };
  
  // Main render
  return (
    <div className="system-settings-container">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('saas.system.systemSettings')}
        </Typography>
      </Box>
      
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="system settings tabs">
          <Tab 
            icon={<SpeedIcon />} 
            iconPosition="start" 
            label={t('saas.system.metrics')} 
            value="metrics" 
          />
          <Tab 
            icon={<SettingsIcon />} 
            iconPosition="start" 
            label={t('saas.system.configuration')} 
            value="config" 
          />
          <Tab 
            icon={<BackupIcon />} 
            iconPosition="start" 
            label={t('saas.system.backups')} 
            value="backups" 
          />
          <Tab 
            icon={<StorageIcon />} 
            iconPosition="start" 
            label={t('saas.system.logs')} 
            value="logs" 
          />
        </Tabs>
      </Box>
      
      <Box mt={3}>
        {activeTab === 'metrics' && renderMetricsTab()}
        {activeTab === 'config' && renderConfigTab()}
        {activeTab === 'backups' && renderBackupsTab()}
        {activeTab === 'logs' && renderLogsTab()}
      </Box>
    </div>
  );
};

export default SystemSettings;
