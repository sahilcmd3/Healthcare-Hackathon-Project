import React, { useEffect, useState } from 'react';
import { 
  Container, 
  Typography, 
  List, 
  ListItem, 
  ListItemText, 
  Divider, 
  CircularProgress, 
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Avatar,
  LinearProgress,
  Button,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Build,
  Schedule,
  AttachMoney,
  TrendingUp,
  CheckCircle,
  Warning,
  Refresh,
  GetApp
} from '@mui/icons-material';
import api from '../services/api';

// Mock AMC data
const mockAMCContracts = [
  {
    id: 1,
    equipment: { name: 'MRI Scanner - Siemens MAGNETOM Vida' },
    vendor: 'Siemens Healthineers',
    start_date: '2024-01-15',
    end_date: '2025-01-15',
    cost: 150000,
    contract_type: 'AMC',
    location: 'Radiology Dept - Room 101',
    nextService: '2024-10-15',
    lastService: '2024-07-15',
    serviceFrequency: 'Quarterly'
  },
  {
    id: 3,
    equipment: { name: 'X-Ray Machine - Philips DigitalDiagnost C90' },
    vendor: 'Philips Healthcare',
    start_date: '2024-05-20',
    end_date: '2025-05-20',
    cost: 45000,
    contract_type: 'AMC',
    location: 'Emergency Department',
    nextService: '2024-09-20',
    lastService: '2024-06-20',
    serviceFrequency: 'Quarterly'
  },
  {
    id: 5,
    equipment: { name: 'Ventilator - Medtronic Puritan Bennett 980' },
    vendor: 'Medtronic',
    start_date: '2024-02-28',
    end_date: '2025-02-28',
    cost: 35000,
    contract_type: 'AMC',
    location: 'ICU Ward',
    nextService: '2024-09-28',
    lastService: '2024-06-28',
    serviceFrequency: 'Quarterly'
  }
];

function AMCPage() {
  const [amcContracts, setAmcContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useMockData, setUseMockData] = useState(false);

  useEffect(() => {
    const fetchAMCContracts = async () => {
      try {
        setLoading(true);
        const response = await api.get('/contracts/');
        // Handle paginated response
        const contractsData = response.data.results || response.data;
        const allContracts = Array.isArray(contractsData) ? contractsData : [];
        const amcOnly = allContracts.filter(contract => contract.contract_type === 'AMC');
        setAmcContracts(amcOnly);
        setError(null);
        setUseMockData(false);
      } catch (error) {
        console.error('Error fetching AMC contracts:', error);
        setError('Backend server not available. Showing demo data.');
        setAmcContracts(mockAMCContracts);
        setUseMockData(true);
      } finally {
        setLoading(false);
      }
    };

    fetchAMCContracts();
  }, []);

  const calculateDaysUntilService = (nextServiceDate) => {
    const today = new Date();
    const serviceDate = new Date(nextServiceDate);
    const diffTime = serviceDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getServiceStatus = (daysUntilService) => {
    if (daysUntilService < 0) return { status: 'Overdue', color: 'error' };
    if (daysUntilService <= 7) return { status: 'Due Soon', color: 'warning' };
    if (daysUntilService <= 30) return { status: 'Upcoming', color: 'info' };
    return { status: 'Scheduled', color: 'success' };
  };

  const totalValue = amcContracts.reduce((sum, contract) => sum + contract.cost, 0);
  const upcomingServices = amcContracts.filter(contract => 
    calculateDaysUntilService(contract.nextService) <= 30
  ).length;
  const overdueServices = amcContracts.filter(contract => 
    calculateDaysUntilService(contract.nextService) < 0
  ).length;

  if (loading) {
    return (
      <Container>
        <Typography variant="h4" gutterBottom>
          AMC Contracts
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
          AMC Contracts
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
            AMC (Annual Maintenance Contracts)
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Monitor and manage annual maintenance contracts for medical equipment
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
                    {amcContracts.length}
                  </Typography>
                  <Typography variant="body2">Active AMC Contracts</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Build />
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
                    {upcomingServices}
                  </Typography>
                  <Typography variant="body2">Upcoming Services</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Schedule />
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
                    {overdueServices}
                  </Typography>
                  <Typography variant="body2">Overdue Services</Typography>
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
                    ${(totalValue / 1000000).toFixed(1)}M
                  </Typography>
                  <Typography variant="body2">Total AMC Value</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <AttachMoney />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* AMC Contracts List */}
      {amcContracts.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No AMC contracts found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              AMC contracts will appear here when they are created
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {amcContracts.map((contract) => {
            const daysUntilService = calculateDaysUntilService(contract.nextService);
            const serviceInfo = getServiceStatus(daysUntilService);
            
            return (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={contract.id}>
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
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Chip label="AMC" color="primary" size="small" />
                      <Chip 
                        label={serviceInfo.status} 
                        color={serviceInfo.color}
                        size="small"
                      />
                    </Box>

                    {/* Equipment Info */}
                    <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem', mb: 1 }}>
                      {contract.equipment?.name || 'Unknown Equipment'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Vendor: {typeof contract.vendor === 'object' ? contract.vendor?.name : contract.vendor}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Location: {contract.location}
                    </Typography>

                    {/* Service Schedule */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                        Service Schedule
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          Frequency:
                        </Typography>
                        <Typography variant="body2">
                          {contract.serviceFrequency}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          Last Service:
                        </Typography>
                        <Typography variant="body2">
                          {contract.lastService}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                          Next Service:
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {contract.nextService}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Contract Details */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Annual Cost:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ${contract.cost.toLocaleString()}
                      </Typography>
                    </Box>

                    {/* Service Countdown */}
                    <Box sx={{ 
                      p: 2, 
                      backgroundColor: serviceInfo.color === 'error' ? 'error.light' : 
                                     serviceInfo.color === 'warning' ? 'warning.light' : 
                                     serviceInfo.color === 'info' ? 'info.light' : 'success.light',
                      borderRadius: 1,
                      textAlign: 'center'
                    }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {daysUntilService > 0 ? `Service in ${daysUntilService} days` : 
                         daysUntilService === 0 ? 'Service due today' : 
                         `Service overdue by ${Math.abs(daysUntilService)} days`}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}

export default AMCPage;