import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
  Alert,
  Tooltip,
  CircularProgress
} from '@mui/material';
import { Delete, FileCopy, Add, ContentCopy } from '@mui/icons-material';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

const LtiProviderConfig = ({ schoolId }) => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeploymentDialog, setOpenDeploymentDialog] = useState(false);
  const [newProvider, setNewProvider] = useState({
    schoolId: schoolId,
    toolName: '',
    toolDescription: '',
    toolUrl: window.location.origin
  });
  const [newDeployment, setNewDeployment] = useState({
    deploymentId: '',
    platformName: ''
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [configView, setConfigView] = useState(false);
  const [configXml, setConfigXml] = useState('');

  useEffect(() => {
    if (schoolId) {
      fetchProviders();
    }
  }, [schoolId]);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/lti/providers/school/${schoolId}`, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`
        }
      });
      setProviders(response.data.ltiProviders || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching LTI providers:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch LTI providers',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const handleCreateProvider = async () => {
    try {
      setLoading(true);
      const response = await axios.post('/api/lti/providers', newProvider, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`
        }
      });
      setProviders([...providers, response.data.ltiProvider]);
      setOpenDialog(false);
      setNewProvider({
        schoolId: schoolId,
        toolName: '',
        toolDescription: '',
        toolUrl: window.location.origin
      });
      setSnackbar({
        open: true,
        message: 'LTI provider created successfully',
        severity: 'success'
      });
      setLoading(false);
    } catch (error) {
      console.error('Error creating LTI provider:', error);
      setSnackbar({
        open: true,
        message: 'Failed to create LTI provider',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const handleDeleteProvider = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`/api/lti/providers/${id}`, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`
        }
      });
      setProviders(providers.filter(provider => provider._id !== id));
      setSnackbar({
        open: true,
        message: 'LTI provider deleted successfully',
        severity: 'success'
      });
      setLoading(false);
    } catch (error) {
      console.error('Error deleting LTI provider:', error);
      setSnackbar({
        open: true,
        message: 'Failed to delete LTI provider',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const handleAddDeployment = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`/api/lti/providers/${selectedProvider._id}/deployments`, newDeployment, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`
        }
      });
      
      // Update the providers list with the new deployment
      const updatedProviders = providers.map(provider => {
        if (provider._id === selectedProvider._id) {
          return {
            ...provider,
            deployments: [...(provider.deployments || []), response.data.deployment]
          };
        }
        return provider;
      });
      
      setProviders(updatedProviders);
      setOpenDeploymentDialog(false);
      setNewDeployment({
        deploymentId: '',
        platformName: ''
      });
      setSnackbar({
        open: true,
        message: 'LTI deployment added successfully',
        severity: 'success'
      });
      setLoading(false);
    } catch (error) {
      console.error('Error adding LTI deployment:', error);
      setSnackbar({
        open: true,
        message: 'Failed to add LTI deployment',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const handleRemoveDeployment = async (providerId, deploymentId) => {
    try {
      setLoading(true);
      await axios.delete(`/api/lti/providers/${providerId}/deployments/${deploymentId}`, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`
        }
      });
      
      // Update the providers list by removing the deployment
      const updatedProviders = providers.map(provider => {
        if (provider._id === providerId) {
          return {
            ...provider,
            deployments: (provider.deployments || []).filter(
              deployment => deployment.deploymentId !== deploymentId
            )
          };
        }
        return provider;
      });
      
      setProviders(updatedProviders);
      setSnackbar({
        open: true,
        message: 'LTI deployment removed successfully',
        severity: 'success'
      });
      setLoading(false);
    } catch (error) {
      console.error('Error removing LTI deployment:', error);
      setSnackbar({
        open: true,
        message: 'Failed to remove LTI deployment',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const handleViewConfig = async (providerId) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/lti/providers/${providerId}/config`, {
        headers: {
          Authorization: `Bearer ${currentUser.token}`
        }
      });
      
      // Convert JSON config to XML for LMS import
      const config = response.data;
      const xml = `
<?xml version="1.0" encoding="UTF-8"?>
<cartridge_basiclti_link xmlns="http://www.imsglobal.org/xsd/imslticc_v1p0"
    xmlns:blti = "http://www.imsglobal.org/xsd/imsbasiclti_v1p0"
    xmlns:lticm ="http://www.imsglobal.org/xsd/imslticm_v1p0"
    xmlns:lticp ="http://www.imsglobal.org/xsd/imslticp_v1p0"
    xmlns:xsi = "http://www.w3.org/2001/XMLSchema-instance"
    xsi:schemaLocation = "http://www.imsglobal.org/xsd/imslticc_v1p0 http://www.imsglobal.org/xsd/lti/ltiv1p0/imslticc_v1p0.xsd
    http://www.imsglobal.org/xsd/imsbasiclti_v1p0 http://www.imsglobal.org/xsd/lti/ltiv1p0/imsbasiclti_v1p0.xsd
    http://www.imsglobal.org/xsd/imslticm_v1p0 http://www.imsglobal.org/xsd/lti/ltiv1p0/imslticm_v1p0.xsd
    http://www.imsglobal.org/xsd/imslticp_v1p0 http://www.imsglobal.org/xsd/lti/ltiv1p0/imslticp_v1p0.xsd">
    <blti:title>${config.title}</blti:title>
    <blti:description>${config.description}</blti:description>
    <blti:launch_url>${config.target_link_uri}</blti:launch_url>
    <blti:extensions platform="canvas.instructure.com">
        <lticm:property name="tool_id">${config.title.replace(/\s+/g, '_').toLowerCase()}</lticm:property>
        <lticm:property name="privacy_level">public</lticm:property>
        <lticm:options name="course_navigation">
            <lticm:property name="enabled">true</lticm:property>
            <lticm:property name="text">${config.title}</lticm:property>
        </lticm:options>
    </blti:extensions>
    <cartridge_bundle identifierref="BLTI001_Bundle"/>
    <cartridge_icon identifierref="BLTI001_Icon"/>
</cartridge_basiclti_link>
      `;
      
      setConfigXml(xml);
      setConfigView(true);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching LTI configuration:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch LTI configuration',
        severity: 'error'
      });
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(
      () => {
        setSnackbar({
          open: true,
          message: 'Copied to clipboard',
          severity: 'success'
        });
      },
      (err) => {
        console.error('Could not copy text: ', err);
        setSnackbar({
          open: true,
          message: 'Failed to copy to clipboard',
          severity: 'error'
        });
      }
    );
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Card>
        <CardHeader
          title="LTI Provider Configuration"
          subheader="Manage LTI integrations with Learning Management Systems"
          action={
            <Button
              color="primary"
              variant="contained"
              startIcon={<Add />}
              onClick={() => setOpenDialog(true)}
            >
              Add LTI Provider
            </Button>
          }
        />
        <Divider />
        <CardContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : providers.length === 0 ? (
            <Typography variant="body1" align="center" sx={{ p: 3 }}>
              No LTI providers configured. Click "Add LTI Provider" to create one.
            </Typography>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Tool Name</TableCell>
                    <TableCell>Client ID</TableCell>
                    <TableCell>URL</TableCell>
                    <TableCell>Deployments</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {providers.map((provider) => (
                    <TableRow key={provider._id}>
                      <TableCell>{provider.toolName}</TableCell>
                      <TableCell>
                        {provider.clientId}
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(provider.clientId)}
                        >
                          <ContentCopy fontSize="small" />
                        </IconButton>
                      </TableCell>
                      <TableCell>{provider.toolUrl}</TableCell>
                      <TableCell>
                        {provider.deployments}
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => {
                            setSelectedProvider(provider);
                            setOpenDeploymentDialog(true);
                          }}
                        >
                          <Add fontSize="small" />
                        </IconButton>
                      </TableCell>
                      <TableCell>{provider.status}</TableCell>
                      <TableCell>
                        <Tooltip title="View Configuration">
                          <IconButton
                            color="primary"
                            onClick={() => handleViewConfig(provider._id)}
                          >
                            <FileCopy />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Provider">
                          <IconButton
                            color="error"
                            onClick={() => handleDeleteProvider(provider._id)}
                          >
                            <Delete />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Add LTI Provider Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add LTI Provider</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Create a new LTI provider to integrate with Learning Management Systems.
          </DialogContentText>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tool Name"
                value={newProvider.toolName}
                onChange={(e) => setNewProvider({ ...newProvider, toolName: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tool Description"
                value={newProvider.toolDescription}
                onChange={(e) => setNewProvider({ ...newProvider, toolDescription: e.target.value })}
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tool URL"
                value={newProvider.toolUrl}
                onChange={(e) => setNewProvider({ ...newProvider, toolUrl: e.target.value })}
                required
                helperText="The base URL of your application (e.g., https://example.com)"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateProvider}
            color="primary"
            variant="contained"
            disabled={!newProvider.toolName || !newProvider.toolUrl}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Deployment Dialog */}
      <Dialog
        open={openDeploymentDialog}
        onClose={() => setOpenDeploymentDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Add LTI Deployment</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Add a new deployment for this LTI provider. You will need the deployment ID from your LMS.
          </DialogContentText>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Deployment ID"
                value={newDeployment.deploymentId}
                onChange={(e) => setNewDeployment({ ...newDeployment, deploymentId: e.target.value })}
                required
                helperText="The deployment ID provided by the LMS"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Platform Name"
                value={newDeployment.platformName}
                onChange={(e) => setNewDeployment({ ...newDeployment, platformName: e.target.value })}
                required
                helperText="The name of the LMS platform (e.g., Canvas, Moodle)"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeploymentDialog(false)}>Cancel</Button>
          <Button
            onClick={handleAddDeployment}
            color="primary"
            variant="contained"
            disabled={!newDeployment.deploymentId || !newDeployment.platformName}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>

      {/* Configuration View Dialog */}
      <Dialog
        open={configView}
        onClose={() => setConfigView(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>LTI Configuration</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Use this configuration to set up the LTI tool in your Learning Management System.
          </DialogContentText>
          <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
            <Typography variant="subtitle1">XML Configuration</Typography>
            <TextField
              fullWidth
              multiline
              rows={10}
              value={configXml}
              InputProps={{
                readOnly: true,
              }}
              variant="outlined"
              sx={{ mt: 1 }}
            />
            <Button
              variant="contained"
              color="primary"
              startIcon={<ContentCopy />}
              onClick={() => copyToClipboard(configXml)}
              sx={{ mt: 2 }}
            >
              Copy XML
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigView(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default LtiProviderConfig;
