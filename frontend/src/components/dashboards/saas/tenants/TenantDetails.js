import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box, Typography, Grid, Card, CardContent, Divider, Button,
  Chip, Avatar, List, ListItem, ListItemText, ListItemAvatar,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  FormControl, InputLabel, Select, MenuItem, Switch, FormControlLabel
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LanguageIcon from '@mui/icons-material/Language';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import SchoolIcon from '@mui/icons-material/School';
import GroupIcon from '@mui/icons-material/Group';
import PaymentIcon from '@mui/icons-material/Payment';
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import StorageIcon from '@mui/icons-material/Storage';
import SpeedIcon from '@mui/icons-material/Speed';
import { PieChart } from '../../../common/charts';

// Component to display tenant details
const TenantDetails = ({ tenant, onClose, onSave }) => {
  const { t } = useTranslation('tenants');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(tenant || {});
  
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
    setIsEditing(false);
  };
  
  // Handle edit mode toggle
  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setFormData(tenant);
    }
  };
  
  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };
  
  // Get status color based on tenant status
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'default';
      case 'suspended':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };
  
  // Prepare data for user roles pie chart
  const userRolesData = [
    { name: 'Admin', value: tenant.userRoles?.admin || 0 },
    { name: 'Instructor', value: tenant.userRoles?.instructor || 0 },
    { name: 'Student', value: tenant.userRoles?.student || 0 },
    { name: 'Support', value: tenant.userRoles?.support || 0 }
  ];
  
  // Prepare data for course types pie chart
  const courseTypesData = [
    { name: 'Video', value: tenant.courseTypes?.video || 0 },
    { name: 'Interactive', value: tenant.courseTypes?.interactive || 0 },
    { name: 'Text', value: tenant.courseTypes?.text || 0 },
    { name: 'Mixed', value: tenant.courseTypes?.mixed || 0 }
  ];
  
  if (!tenant) return null;
  
  return (
    <Dialog
      open={true}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {isEditing ? t('saas.tenants.editTenant') : t('saas.tenants.tenantDetails')}
          </Typography>
          <Box>
            <Button
              variant={isEditing ? "contained" : "outlined"}
              color={isEditing ? "primary" : "secondary"}
              startIcon={isEditing ? null : <EditIcon />}
              onClick={handleEditToggle}
              sx={{ mr: 1 }}
            >
              {isEditing ? t('saas.tenants.cancel') : t('saas.tenants.edit')}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<CloseIcon />}
              onClick={onClose}
            >
              {t('saas.tenants.close')}
            </Button>
          </Box>
        </Box>
      </DialogTitle>
      
      <DialogContent dividers>
        {isEditing ? (
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label={t('saas.tenants.name')}
                  name="name"
                  value={formData.name || ''}
                  onChange={handleChange}
                  variant="outlined"
                  margin="normal"
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label={t('saas.tenants.domain')}
                  name="domain"
                  value={formData.domain || ''}
                  onChange={handleChange}
                  variant="outlined"
                  margin="normal"
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel id="plan-label">{t('saas.tenants.plan')}</InputLabel>
                  <Select
                    labelId="plan-label"
                    name="plan"
                    value={formData.plan || ''}
                    onChange={handleChange}
                    label={t('saas.tenants.plan')}
                    required
                  >
                    <MenuItem value="free">{t('saas.tenants.free')}</MenuItem>
                    <MenuItem value="basic">{t('saas.tenants.basic')}</MenuItem>
                    <MenuItem value="professional">{t('saas.tenants.professional')}</MenuItem>
                    <MenuItem value="enterprise">{t('saas.tenants.enterprise')}</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="normal">
                  <InputLabel id="status-label">{t('saas.tenants.status')}</InputLabel>
                  <Select
                    labelId="status-label"
                    name="status"
                    value={formData.status || ''}
                    onChange={handleChange}
                    label={t('saas.tenants.status')}
                    required
                  >
                    <MenuItem value="active">{t('saas.tenants.active')}</MenuItem>
                    <MenuItem value="inactive">{t('saas.tenants.inactive')}</MenuItem>
                    <MenuItem value="suspended">{t('saas.tenants.suspended')}</MenuItem>
                    <MenuItem value="pending">{t('saas.tenants.pending')}</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label={t('saas.tenants.industry')}
                  name="industry"
                  value={formData.industry || ''}
                  onChange={handleChange}
                  variant="outlined"
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label={t('saas.tenants.region')}
                  name="region"
                  value={formData.region || ''}
                  onChange={handleChange}
                  variant="outlined"
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label={t('saas.tenants.contactName')}
                  name="contactName"
                  value={formData.contactName || ''}
                  onChange={handleChange}
                  variant="outlined"
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label={t('saas.tenants.contactEmail')}
                  name="contactEmail"
                  value={formData.contactEmail || ''}
                  onChange={handleChange}
                  variant="outlined"
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label={t('saas.tenants.contactPhone')}
                  name="contactPhone"
                  value={formData.contactPhone || ''}
                  onChange={handleChange}
                  variant="outlined"
                  margin="normal"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.billingEnabled || false}
                      onChange={handleChange}
                      name="billingEnabled"
                      color="primary"
                    />
                  }
                  label={t('saas.tenants.billingEnabled')}
                />
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" justifyContent="flex-end" mt={3}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                  >
                    {t('saas.tenants.saveChanges')}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        ) : (
          <Grid container spacing={3}>
            {/* Tenant Overview */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <BusinessIcon color="primary" sx={{ mr: 2, fontSize: 40 }} />
                    <Box>
                      <Typography variant="h5">{tenant.name}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        {tenant.domain}
                      </Typography>
                    </Box>
                    <Box ml="auto">
                      <Chip
                        label={t(`saas.tenants.${tenant.status}`)}
                        color={getStatusColor(tenant.status)}
                      />
                    </Box>
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <List dense>
                        <ListItem>
                          <ListItemAvatar>
                            <Avatar>
                              <PersonIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={t('saas.tenants.contactName')}
                            secondary={tenant.contactName}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemAvatar>
                            <Avatar>
                              <EmailIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={t('saas.tenants.contactEmail')}
                            secondary={tenant.contactEmail}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemAvatar>
                            <Avatar>
                              <PhoneIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={t('saas.tenants.contactPhone')}
                            secondary={tenant.contactPhone}
                          />
                        </ListItem>
                      </List>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <List dense>
                        <ListItem>
                          <ListItemAvatar>
                            <Avatar>
                              <LocationOnIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={t('saas.tenants.region')}
                            secondary={tenant.region}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemAvatar>
                            <Avatar>
                              <LanguageIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={t('saas.tenants.industry')}
                            secondary={tenant.industry}
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemAvatar>
                            <Avatar>
                              <CalendarTodayIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={t('saas.tenants.created')}
                            secondary={formatDate(tenant.createdAt)}
                          />
                        </ListItem>
                      </List>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Subscription Info */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {t('saas.tenants.subscriptionInfo')}
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <PaymentIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={t('saas.tenants.plan')}
                        secondary={tenant.plan}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <CalendarTodayIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={t('saas.tenants.billingCycle')}
                        secondary={tenant.billingCycle}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <PaymentIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={t('saas.tenants.billingEnabled')}
                        secondary={tenant.billingEnabled ? t('saas.tenants.yes') : t('saas.tenants.no')}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <CalendarTodayIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={t('saas.tenants.nextBillingDate')}
                        secondary={formatDate(tenant.nextBillingDate)}
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Usage Stats */}
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {t('saas.tenants.usageStats')}
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <GroupIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={t('saas.tenants.totalUsers')}
                        secondary={tenant.users}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <SchoolIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={t('saas.tenants.totalCourses')}
                        secondary={tenant.courses}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <StorageIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={t('saas.tenants.storageUsed')}
                        secondary={`${tenant.storageUsed} GB / ${tenant.storageLimit} GB`}
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <SpeedIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={t('saas.tenants.bandwidthUsed')}
                        secondary={`${tenant.bandwidthUsed} GB / ${tenant.bandwidthLimit} GB`}
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
            
            {/* User Roles Distribution */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {t('saas.tenants.userRolesDistribution')}
                  </Typography>
                  <Box height={250}>
                    <PieChart
                      data={userRolesData}
                      nameKey="name"
                      dataKey="value"
                      colors={['#3f51b5', '#f50057', '#4caf50', '#ff9800']}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Course Types Distribution */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {t('saas.tenants.courseTypesDistribution')}
                  </Typography>
                  <Box height={250}>
                    <PieChart
                      data={courseTypesData}
                      nameKey="name"
                      dataKey="value"
                      colors={['#2196f3', '#9c27b0', '#ff5722', '#ffc107']}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </DialogContent>
      
      {!isEditing && (
        <DialogActions>
          <Button
            variant="contained"
            color="primary"
            onClick={onClose}
          >
            {t('saas.tenants.close')}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default TenantDetails;
