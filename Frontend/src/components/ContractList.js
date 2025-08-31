import React, { useEffect, useState } from 'react';
import { 
  List, 
  ListItem, 
  ListItemText, 
  Divider, 
  Typography, 
  CircularProgress, 
  Alert,
  Box,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  Edit,
  Delete,
  Visibility,
  Schedule,
  Assignment,
  Build,
  AttachMoney
} from '@mui/icons-material';
import api from '../services/api';

// Mock data for contracts (fallback when API is not available)
const mockContracts = [
  {
    id: 1,
    contract_type: 'AMC',
    equipment: { name: 'MRI Scanner - Siemens MAGNETOM Vida' },
    vendor: 'Siemens Healthineers',
    start_date: '2024-01-15',
    end_date: '2025-01-15',
    cost: 150000,
    status: 'Active',
    location: 'Radiology Dept - Room 101'
  },
  {
    id: 2,
    contract_type: 'CMC',
    equipment: { name: 'CT Scanner - GE Revolution CT' },
    vendor: 'GE Healthcare',
    start_date: '2024-03-10',
    end_date: '2024-12-10',
    cost: 85000,
    status: 'Expiring Soon',
    location: 'Radiology Dept - Room 102'
  },
  {
    id: 3,
    contract_type: 'AMC',
    equipment: { name: 'X-Ray Machine - Philips DigitalDiagnost C90' },
    vendor: 'Philips Healthcare',
    start_date: '2024-05-20',
    end_date: '2025-05-20',
    cost: 45000,
    status: 'Active',
    location: 'Emergency Department'
  },
  {
    id: 4,
    contract_type: 'CMC',
    equipment: { name: 'Ultrasound - Mindray DC-80' },
    vendor: 'Mindray Medical',
    start_date: '2024-07-01',
    end_date: '2025-01-01',
    cost: 25000,
    status: 'Active',
    location: 'OB/GYN Department'
  },
  {
    id: 5,
    contract_type: 'AMC',
    equipment: { name: 'Ventilator - Medtronic Puritan Bennett 980' },
    vendor: 'Medtronic',
    start_date: '2024-02-28',
    end_date: '2025-02-28',
    cost: 35000,
    status: 'Active',
    location: 'ICU Ward'
  }
];

function ContractList() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useMockData, setUseMockData] = useState(false);

  useEffect(() => {
    const fetchContracts = async () => {
      try {
        setLoading(true);
        const response = await api.get('/contracts/');
        // Handle paginated response from Django REST Framework
        const contractsData = response.data.results || response.data;
        setContracts(Array.isArray(contractsData) ? contractsData : []);
        setError(null);
        setUseMockData(false);
      } catch (error) {
        console.error('Error fetching contracts:', error);
        setError('Backend server not available. Showing demo data.');
        setContracts(mockContracts);
        setUseMockData(true);
      } finally {
        setLoading(false);
      }
    };

    fetchContracts();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Expiring Soon': return 'warning';
      case 'Expired': return 'error';
      default: return 'default';
    }
  };

  const getTypeColor = (type) => {
    return type === 'AMC' ? 'primary' : 'secondary';
  };

  const calculateDaysLeft = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusFromDays = (daysLeft) => {
    if (daysLeft < 0) return 'Expired';
    if (daysLeft <= 60) return 'Expiring Soon';
    return 'Active';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !useMockData) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (contracts.length === 0 && !useMockData) {
    return (
      <Box sx={{ textAlign: 'center', p: 4 }}>
        <Typography variant="h6" color="text.secondary">
          No contracts found
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Add your first contract using the form above
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {useMockData && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Showing demo data - Backend server not available
        </Alert>
      )}
      
      <Grid container spacing={2}>
        {contracts.map((contract) => {
          const daysLeft = calculateDaysLeft(contract.end_date);
          const status = getStatusFromDays(daysLeft);
          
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
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Chip 
                        label={contract.contract_type} 
                        color={getTypeColor(contract.contract_type)}
                        size="small"
                      />
                      <Chip 
                        label={status} 
                        color={getStatusColor(status)}
                        size="small"
                      />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="View Details">
                        <IconButton size="small">
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton size="small">
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error">
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  {/* Equipment Info */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem', mb: 1 }}>
                      {contract.equipment?.name || 'Unknown Equipment'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Vendor: {typeof contract.vendor === 'object' ? contract.vendor?.name : contract.vendor || 'Unknown Vendor'}
                    </Typography>
                    {contract.location && (
                      <Typography variant="body2" color="text.secondary">
                        Location: {contract.location}
                      </Typography>
                    )}
                  </Box>

                  {/* Contract Details */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Schedule fontSize="small" color="action" />
                      <Typography variant="body2">
                        {contract.start_date} to {contract.end_date}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AttachMoney fontSize="small" color="action" />
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        ${contract.cost?.toLocaleString() || '0'}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Days Left Indicator */}
                  <Box sx={{ 
                    p: 2, 
                    backgroundColor: status === 'Expiring Soon' ? 'warning.light' : 
                                   status === 'Expired' ? 'error.light' : 'success.light',
                    borderRadius: 1,
                    textAlign: 'center'
                  }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {daysLeft > 0 ? `${daysLeft} days remaining` : 
                       daysLeft === 0 ? 'Expires today' : 
                       `Expired ${Math.abs(daysLeft)} days ago`}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}

export default ContractList;