import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { 
  CssBaseline, 
  AppBar, 
  Toolbar, 
  Typography, 
  Container, 
  Box, 
  Button,
  Chip,
  Avatar
} from '@mui/material';
import { 
  Link, 
  useLocation 
} from 'react-router-dom';
import {
  MedicalServices,
  Assignment,
  Inventory,
  Business,
  Build,
  Settings
} from '@mui/icons-material';
import theme from './theme';
import ErrorBoundary from './ErrorBoundary';
import ContractsPage from './pages/ContractsPage';
import EquipmentPage from './pages/EquipmentPage';
import VendorPage from './pages/VendorPage';
import AMCPage from './pages/AMCPage';
import CMPage from './pages/CMPage';
import DebugPage from './pages/DebugPage';
import './App.css'

function NavigationBar() {
  const location = useLocation();

  const navigationItems = [
    { path: '/contracts', label: 'Contracts', icon: <Assignment sx={{ fontSize: 20 }} /> },
    { path: '/equipment', label: 'Equipment', icon: <Inventory sx={{ fontSize: 20 }} /> },
    { path: '/vendors', label: 'Vendors', icon: <Business sx={{ fontSize: 20 }} /> },
    { path: '/amc', label: 'AMC', icon: <Build sx={{ fontSize: 20 }} /> },
    { path: '/cm', label: 'CM', icon: <Settings sx={{ fontSize: 20 }} /> },
  ];

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar sx={{ justifyContent: 'space-between', px: 3, py: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1,
            backgroundColor: 'primary.main',
            color: 'white',
            px: 2,
            py: 1,
            borderRadius: 2
          }}>
            <MedicalServices sx={{ fontSize: 24 }} />
            <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
              HealthCare HMS
            </Typography>
          </Box>
          <Chip 
            label="v2.0" 
            size="small" 
            color="primary" 
            variant="outlined"
            sx={{ fontSize: '0.75rem' }}
          />
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          {navigationItems.map((item) => (
            <Button
              key={item.path}
              color="inherit"
              component={Link}
              to={item.path}
              startIcon={item.icon}
              sx={{
                backgroundColor: location.pathname === item.path ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                color: location.pathname === item.path ? 'primary.main' : 'text.primary',
                borderRadius: 2,
                px: 2,
                py: 1,
                fontWeight: location.pathname === item.path ? 600 : 400,
                '&:hover': {
                  backgroundColor: 'rgba(37, 99, 235, 0.05)',
                },
                transition: 'all 0.2s ease-in-out'
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Dr. Sarah Johnson
          </Typography>
          <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, fontSize: 14 }}>
            SJ
          </Avatar>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <Router>
          <div className="App">
            <NavigationBar />
            <Box sx={{ 
              minHeight: 'calc(100vh - 80px)',
              backgroundColor: 'background.default',
              pt: 4,
              pb: 4
            }}>
              <Container maxWidth="xl" sx={{ px: 3 }}>
                <ErrorBoundary>
                  <Routes>
                    <Route path="/" element={<Navigate to="/contracts" replace />} />
                    <Route path="/debug" element={<DebugPage />} />
                    <Route path="/contracts" element={<ContractsPage />} />
                    <Route path="/equipment" element={<EquipmentPage />} />
                    <Route path="/vendors" element={<VendorPage />} />
                    <Route path="/amc" element={<AMCPage />} />
                    <Route path="/cm" element={<CMPage />} />
                  </Routes>
                </ErrorBoundary>
              </Container>
            </Box>
          </div>
        </Router>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
