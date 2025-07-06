import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  Chip,
  Button,
  Alert,
  CircularProgress
} from '@mui/material';
import { 
  Code as CodeIcon, 
  BugReport as BugReportIcon,
  Info as InfoIcon,
  ArrowBack as ArrowBackIcon 
} from '@mui/icons-material';

/**
 * Debug Route Component
 * A reusable component for displaying debug information about routes that
 * don't have a proper implementation yet. This helps identify missing components
 * and provides context about what the route is supposed to do.
 */
const DebugRouteComponent = ({
  title = 'Component Not Yet Implemented',
  expectedData = [],
  description = '',
  suggestedComponent = '',
  apiEndpoints = []
}) => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Extract path parameters if any
  const pathSegments = location.pathname.split('/').filter(segment => segment);
  const currentPath = `/${pathSegments.join('/')}`;
  
  // Go back handler
  const handleGoBack = () => {
    navigate(-1);
  };

  // Mock data loading effect
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button 
        startIcon={<ArrowBackIcon />}
        onClick={handleGoBack}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

      <Paper
        elevation={3}
        sx={{
          p: 3,
          borderLeft: '5px solid #ff9800',
          mb: 4,
          backgroundColor: '#FFF8E1'
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <BugReportIcon color="warning" fontSize="large" />
          </Grid>
          <Grid item xs>
            <Typography variant="h5" component="h1" gutterBottom>
              {title}
            </Typography>
            <Typography variant="body1" color="textSecondary">
              This component is a placeholder and hasn't been fully implemented yet.
              You're seeing this debug view because the component is under development.
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <InfoIcon sx={{ mr: 1 }} color="primary" />
                Route Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Typography variant="body1" gutterBottom>
                <strong>Current Path:</strong> {currentPath}
              </Typography>
              
              <Typography variant="body1" gutterBottom>
                <strong>Route Segments:</strong>
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {pathSegments.map((segment, index) => (
                  <Chip 
                    key={index}
                    label={segment}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Box>

              {description && (
                <>
                  <Typography variant="body1" gutterBottom>
                    <strong>Expected Functionality:</strong>
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {description}
                  </Typography>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <CodeIcon sx={{ mr: 1 }} color="secondary" />
                Development Details
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {suggestedComponent && (
                <Typography variant="body2" gutterBottom>
                  <strong>Suggested Component Name:</strong> {suggestedComponent}
                </Typography>
              )}

              {apiEndpoints.length > 0 && (
                <>
                  <Typography variant="body2" gutterBottom sx={{ mt: 2 }}>
                    <strong>Expected API Endpoints:</strong>
                  </Typography>
                  <Box sx={{ backgroundColor: '#f5f5f5', p: 1.5, borderRadius: 1, mb: 2 }}>
                    {apiEndpoints.map((endpoint, index) => (
                      <Typography key={index} variant="body2" component="div" sx={{ fontFamily: 'monospace', mb: 0.5 }}>
                        {endpoint}
                      </Typography>
                    ))}
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Expected Data
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                  <CircularProgress size={40} />
                </Box>
              ) : (
                expectedData.length > 0 ? (
                  <Box sx={{ backgroundColor: '#f5f5f5', p: 2, borderRadius: 1, overflow: 'auto' }}>
                    <pre style={{ margin: 0, fontFamily: 'monospace' }}>
                      {JSON.stringify(expectedData, null, 2)}
                    </pre>
                  </Box>
                ) : (
                  <Alert severity="info">No expected data defined for this route yet.</Alert>
                )
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DebugRouteComponent;
