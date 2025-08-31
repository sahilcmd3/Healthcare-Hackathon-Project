import React, { useState } from 'react';
import { 
  Container, 
  Typography, 
  Box, 
  Card, 
  CardContent, 
  Grid,
  Button,
  Chip,
  Avatar,
  LinearProgress,
  Alert,
  Divider
} from '@mui/material';
import {
  Assignment,
  TrendingUp,
  Schedule,
  Warning,
  CheckCircle,
  AttachMoney
} from '@mui/icons-material';
import ContractForm from '../components/ContractForm';
import ContractList from '../components/ContractList';

// Mock contract data for dashboard
const contractStats = {
  total: 42,
  active: 35,
  expiringSoon: 8,
  totalValue: 12500000,
  amcContracts: 28,
  cmcContracts: 14
};

const recentContracts = [
  {
    id: 1,
    equipment: 'MRI Scanner - Siemens',
    vendor: 'Siemens Healthineers',
    type: 'AMC',
    value: 150000,
    startDate: '2024-08-01',
    endDate: '2025-07-31',
    status: 'Active',
    daysLeft: 280
  },
  {
    id: 2,
    equipment: 'CT Scanner - GE',
    vendor: 'GE Healthcare',
    type: 'CMC',
    value: 85000,
    startDate: '2024-07-15',
    endDate: '2025-01-15',
    status: 'Expiring Soon',
    daysLeft: 45
  },
  {
    id: 3,
    equipment: 'X-Ray Machine - Philips',
    vendor: 'Philips Healthcare',
    type: 'AMC',
    value: 45000,
    startDate: '2024-06-01',
    endDate: '2025-05-31',
    status: 'Active',
    daysLeft: 220
  }
];

function ContractsPage() {
  const [showAlert] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Expiring Soon': return 'warning';
      case 'Expired': return 'error';
      default: return 'default';
    }
  };

  const getProgressValue = (daysLeft, totalDays = 365) => {
    return Math.max(0, Math.min(100, (daysLeft / totalDays) * 100));
  };

  return (
    <Container maxWidth="xl">
      {showAlert && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Contract operation completed successfully!
        </Alert>
      )}

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
          Contract Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Monitor and manage all equipment service contracts
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 600 }}>
                    {contractStats.total}
                  </Typography>
                  <Typography variant="body2">Total Contracts</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Assignment />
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
                    {contractStats.active}
                  </Typography>
                  <Typography variant="body2">Active Contracts</Typography>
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
                    {contractStats.expiringSoon}
                  </Typography>
                  <Typography variant="body2">Expiring Soon</Typography>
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
                    ${(contractStats.totalValue / 1000000).toFixed(1)}M
                  </Typography>
                  <Typography variant="body2">Total Value</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <AttachMoney />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Left Column - Contract Types & Recent Contracts */}
        <Grid size={{ xs: 12, lg: 4 }}>
          {/* Quick Stats */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Contract Types
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">AMC Contracts</Typography>
                  <Chip label={contractStats.amcContracts} color="primary" size="small" />
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={(contractStats.amcContracts / contractStats.total) * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2">CMC Contracts</Typography>
                  <Chip label={contractStats.cmcContracts} color="secondary" size="small" />
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={(contractStats.cmcContracts / contractStats.total) * 100}
                  color="secondary"
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </CardContent>
          </Card>

          {/* Recent Contracts */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Recent Contracts
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {recentContracts.map((contract, index) => (
                  <Box key={contract.id}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                          {contract.equipment}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {typeof contract.vendor === 'object' ? contract.vendor?.name : contract.vendor}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                          <Chip 
                            label={contract.type} 
                            size="small" 
                            color={contract.type === 'AMC' ? 'primary' : 'secondary'}
                          />
                          <Chip 
                            label={contract.status} 
                            size="small" 
                            color={getStatusColor(contract.status)}
                          />
                        </Box>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          ${contract.value.toLocaleString()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {contract.daysLeft} days left
                        </Typography>
                      </Box>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={getProgressValue(contract.daysLeft)}
                      color={contract.status === 'Expiring Soon' ? 'warning' : 'primary'}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                    {index < recentContracts.length - 1 && <Divider sx={{ mt: 2 }} />}
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Middle Column - Add New Contract Form */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                Add New Contract
              </Typography>
              <ContractForm />
            </CardContent>
          </Card>

          {/* All Contracts Section - Below the form */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                All Contracts
              </Typography>
              <ContractList />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

export default ContractsPage;