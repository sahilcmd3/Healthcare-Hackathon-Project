import React, { useEffect, useState } from 'react';
import { 
  Container, 
  Typography, 
  CircularProgress, 
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Avatar,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Settings,
  Schedule,
  AttachMoney,
  Build,
  Warning,
  CheckCircle,
  Refresh,
  GetApp,
  PlayArrow,
  Pause
} from '@mui/icons-material';
import api from '../services/api';

// Mock CMC data with maintenance activities
const mockCMCContracts = [
  {
    id: 2,
    equipment: { name: 'CT Scanner - GE Revolution CT' },
    vendor: 'GE Healthcare',
    start_date: '2024-03-10',
    end_date: '2024-12-10',
    cost: 85000,
    contract_type: 'CMC',
    location: 'Radiology Dept - Room 102',
    maintenanceType: 'Preventive + Corrective',
    responseTime: '4 hours',
    coverage: '24/7',
    lastMaintenance: '2024-08-01',
    uptime: 98.5,
    breakdowns: 2,
    recentActivities: [
      { date: '2024-08-15', type: 'Preventive', description: 'Quarterly maintenance check', status: 'Completed' },
      { date: '2024-07-22', type: 'Corrective', description: 'Display calibration', status: 'Completed' },
      { date: '2024-06-10', type: 'Preventive', description: 'Filter replacement', status: 'Completed' }
    ]
  },
  {
    id: 4,
    equipment: { name: 'Ultrasound - Mindray DC-80' },
    vendor: 'Mindray Medical',
    start_date: '2024-07-01',
    end_date: '2025-01-01',
    cost: 25000,
    contract_type: 'CMC',
    location: 'OB/GYN Department',
    maintenanceType: 'Comprehensive',
    responseTime: '8 hours',
    coverage: 'Business Hours',
    lastMaintenance: '2024-08-10',
    uptime: 99.2,
    breakdowns: 0,
    recentActivities: [
      { date: '2024-08-20', type: 'Preventive', description: 'Probe inspection and cleaning', status: 'Completed' },
      { date: '2024-07-25', type: 'Preventive', description: 'Software update', status: 'Completed' },
      { date: '2024-07-05', type: 'Installation', description: 'Initial setup and testing', status: 'Completed' }
    ]
  }
];

function CMPage() {
  const [cmcContracts, setCmcContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useMockData, setUseMockData] = useState(false);

  useEffect(() => {
    const fetchCMCContracts = async () => {
      try {
        setLoading(true);
        const response = await api.get('/contracts/');
        // Handle paginated response
        const contractsData = response.data.results || response.data;
        const allContracts = Array.isArray(contractsData) ? contractsData : [];
        const cmcOnly = allContracts.filter(contract => contract.contract_type === 'CMC');
        setCmcContracts(cmcOnly);
        setError(null);
        setUseMockData(false);
      } catch (error) {
        console.error('Error fetching CMC contracts:', error);
        setError('Backend server not available. Showing demo data.');
        setCmcContracts(mockCMCContracts);
        setUseMockData(true);
      } finally {
        setLoading(false);
      }
    };

    fetchCMCContracts();
  }, []);

  const totalValue = cmcContracts.reduce((sum, contract) => sum + contract.cost, 0);
  const avgUptime = cmcContracts.reduce((sum, contract) => sum + (contract.uptime || 99), 0) / cmcContracts.length || 0;
  const totalBreakdowns = cmcContracts.reduce((sum, contract) => sum + (contract.breakdowns || 0), 0);

  if (loading) {
    return (
      <Container>
        <Typography variant="h4" gutterBottom>
          CMC Contracts
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error && !useMockData) {
    return (
      <Container>
        <Typography variant="h4" gutterBottom>
          CMC Contracts
        </Typography>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
            CMC (Comprehensive Maintenance Contracts)
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Comprehensive maintenance with preventive and corrective services
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Refresh />}>
            Refresh
          </Button>
          <Button variant="contained" startIcon={<GetApp />}>
            Export Report
          </Button>
        </Box>
      </Box>

      {useMockData && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Showing demo data - Backend server not available
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {cmcContracts.length}
                  </Typography>
                  <Typography variant="body2">Active CMC Contracts</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Settings />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {avgUptime.toFixed(1)}%
                  </Typography>
                  <Typography variant="body2">Average Uptime</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <CheckCircle />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {totalBreakdowns}
                  </Typography>
                  <Typography variant="body2">Total Breakdowns</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Warning />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    ${(totalValue / 1000).toFixed(0)}K
                  </Typography>
                  <Typography variant="body2">Total CMC Value</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <AttachMoney />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* CMC Contracts List */}
      {cmcContracts.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No CMC contracts found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              CMC contracts will appear here when they are created
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {cmcContracts.map((contract) => (
            <Grid size={{ xs: 12, lg: 6 }} key={contract.id}>
              <Card sx={{ 
                height: '100%',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 3
                }
              }}>
                <CardContent>
                  {/* Header */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        {contract.equipment?.name || 'Unknown Equipment'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {typeof contract.vendor === 'object' ? contract.vendor?.name : contract.vendor} • {contract.location}
                      </Typography>
                    </Box>
                    <Chip label="CMC" color="secondary" size="small" />
                  </Box>

                  {/* Performance Metrics */}
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid size={{ xs: 4 }}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" color="success.main" sx={{ fontWeight: 600 }}>
                          {contract.uptime}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Uptime
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" color="primary.main" sx={{ fontWeight: 600 }}>
                          {contract.breakdowns}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Breakdowns
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" color="secondary.main" sx={{ fontWeight: 600 }}>
                          ${(contract.cost / 1000).toFixed(0)}K
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Annual Cost
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Contract Details */}
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 3 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Maintenance Type
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {contract.maintenanceType}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Response Time
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {contract.responseTime}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Coverage
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {contract.coverage}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Last Maintenance
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {contract.lastMaintenance}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Recent Activities */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                      Recent Activities
                    </Typography>
                    <List dense sx={{ bgcolor: 'grey.50', borderRadius: 1 }}>
                      {(contract.recentActivities || []).slice(0, 3).map((activity, index) => (
                        <ListItem key={index} sx={{ py: 0.5 }}>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip 
                                  label={activity.type} 
                                  size="small" 
                                  color={activity.type === 'Corrective' ? 'warning' : 'primary'}
                                  variant="outlined"
                                />
                                <Typography variant="body2">
                                  {activity.description}
                                </Typography>
                              </Box>
                            }
                            secondary={activity.date}
                          />
                          <ListItemSecondaryAction>
                            <Chip 
                              label={activity.status} 
                              size="small" 
                              color="success"
                              variant="outlined"
                            />
                          </ListItemSecondaryAction>
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}

export default CMPage;