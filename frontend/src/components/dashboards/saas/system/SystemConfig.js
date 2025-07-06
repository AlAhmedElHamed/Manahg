import React, { useState } from 'react';
import { 
  Card, CardContent, Typography, Box, Grid, Button, TextField, 
  FormControl, InputLabel, Select, MenuItem, Switch, FormControlLabel,
  Divider, Alert, Snackbar
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import SaveIcon from '@mui/icons-material/Save';
import RestoreIcon from '@mui/icons-material/Restore';
import SecurityIcon from '@mui/icons-material/Security';
import StorageIcon from '@mui/icons-material/Storage';
import SettingsIcon from '@mui/icons-material/Settings';
import CloudIcon from '@mui/icons-material/Cloud';

// Component to display and manage system configuration
const SystemConfig = ({ config, onSave, loading, error }) => {
  const { t } = useTranslation('system');
  const [formData, setFormData] = useState(config || {});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  
  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    setSnackbar({
      open: true,
      message: t('saas.system.configSaved'),
      severity: 'success'
    });
  };
  
  // Handle reset to defaults
  const handleReset = () => {
    setFormData(config);
    setSnackbar({
      open: true,
      message: t('saas.system.configReset'),
      severity: 'info'
    });
  };
  
  // Handle snackbar close
  const handleSnackbarClose = () => {
    setSnackbar({
      ...snackbar,
      open: false
    });
  };
  
  if (!config) return null;
  
  return (
    <>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* General Settings */}
          <Grid item xs={12}>
            <Box display="flex" alignItems="center" mb={2}>
              <SettingsIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">{t('saas.system.generalSettings')}</Typography>
            </Box>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.systemName')}
                      name="systemName"
                      value={formData.systemName || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth margin="normal">
                      <InputLabel id="environment-label">{t('saas.system.environment')}</InputLabel>
                      <Select
                        labelId="environment-label"
                        name="environment"
                        value={formData.environment || ''}
                        onChange={handleChange}
                        label={t('saas.system.environment')}
                      >
                        <MenuItem value="production">{t('saas.system.production')}</MenuItem>
                        <MenuItem value="staging">{t('saas.system.staging')}</MenuItem>
                        <MenuItem value="development">{t('saas.system.development')}</MenuItem>
                        <MenuItem value="testing">{t('saas.system.testing')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.defaultLanguage')}
                      name="defaultLanguage"
                      value={formData.defaultLanguage || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.defaultTimezone')}
                      name="defaultTimezone"
                      value={formData.defaultTimezone || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.maintenanceMode || false}
                          onChange={handleChange}
                          name="maintenanceMode"
                          color="primary"
                        />
                      }
                      label={t('saas.system.maintenanceMode')}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.debugMode || false}
                          onChange={handleChange}
                          name="debugMode"
                          color="primary"
                        />
                      }
                      label={t('saas.system.debugMode')}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          
          {/* Security Settings */}
          <Grid item xs={12}>
            <Box display="flex" alignItems="center" mb={2} mt={2}>
              <SecurityIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">{t('saas.system.securitySettings')}</Typography>
            </Box>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.forceSSL || false}
                          onChange={handleChange}
                          name="forceSSL"
                          color="primary"
                        />
                      }
                      label={t('saas.system.forceSSL')}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.twoFactorAuth || false}
                          onChange={handleChange}
                          name="twoFactorAuth"
                          color="primary"
                        />
                      }
                      label={t('saas.system.twoFactorAuth')}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.sessionTimeout')}
                      name="sessionTimeout"
                      type="number"
                      value={formData.sessionTimeout || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                      InputProps={{
                        endAdornment: <Typography variant="body2">{t('saas.system.minutes')}</Typography>
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth margin="normal">
                      <InputLabel id="password-policy-label">{t('saas.system.passwordPolicy')}</InputLabel>
                      <Select
                        labelId="password-policy-label"
                        name="passwordPolicy"
                        value={formData.passwordPolicy || ''}
                        onChange={handleChange}
                        label={t('saas.system.passwordPolicy')}
                      >
                        <MenuItem value="low">{t('saas.system.low')}</MenuItem>
                        <MenuItem value="medium">{t('saas.system.medium')}</MenuItem>
                        <MenuItem value="high">{t('saas.system.high')}</MenuItem>
                        <MenuItem value="custom">{t('saas.system.custom')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          
          {/* Database Settings */}
          <Grid item xs={12}>
            <Box display="flex" alignItems="center" mb={2} mt={2}>
              <StorageIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">{t('saas.system.databaseSettings')}</Typography>
            </Box>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.databaseHost')}
                      name="databaseHost"
                      value={formData.databaseHost || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.databaseName')}
                      name="databaseName"
                      value={formData.databaseName || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.automaticBackups || false}
                          onChange={handleChange}
                          name="automaticBackups"
                          color="primary"
                        />
                      }
                      label={t('saas.system.automaticBackups')}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.backupFrequency')}
                      name="backupFrequency"
                      value={formData.backupFrequency || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                      InputProps={{
                        endAdornment: <Typography variant="body2">{t('saas.system.hours')}</Typography>
                      }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          
          {/* API Settings */}
          <Grid item xs={12}>
            <Box display="flex" alignItems="center" mb={2} mt={2}>
              <CloudIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">{t('saas.system.apiSettings')}</Typography>
            </Box>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.enableAPI || false}
                          onChange={handleChange}
                          name="enableAPI"
                          color="primary"
                        />
                      }
                      label={t('saas.system.enableAPI')}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.requireAPIKey || false}
                          onChange={handleChange}
                          name="requireAPIKey"
                          color="primary"
                        />
                      }
                      label={t('saas.system.requireAPIKey')}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.apiRateLimit')}
                      name="apiRateLimit"
                      type="number"
                      value={formData.apiRateLimit || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                      InputProps={{
                        endAdornment: <Typography variant="body2">{t('saas.system.requestsPerMinute')}</Typography>
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label={t('saas.system.apiVersion')}
                      name="apiVersion"
                      value={formData.apiVersion || ''}
                      onChange={handleChange}
                      variant="outlined"
                      margin="normal"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          
          {/* Action Buttons */}
          <Grid item xs={12}>
            <Box display="flex" justifyContent="flex-end" mt={3}>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<RestoreIcon />}
                onClick={handleReset}
                sx={{ mr: 2 }}
              >
                {t('saas.system.resetToDefaults')}
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<SaveIcon />}
                disabled={loading}
              >
                {loading ? t('saas.system.saving') : t('saas.system.saveChanges')}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
      
      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}
      
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default SystemConfig;
