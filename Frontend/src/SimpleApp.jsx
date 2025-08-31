import React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Typography, Container } from '@mui/material';
import theme from './theme';

function SimpleApp() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container>
        <Typography variant="h4" gutterBottom>
          Healthcare Management System
        </Typography>
        <Typography variant="body1">
          The app is loading successfully. Testing Material-UI integration.
        </Typography>
      </Container>
    </ThemeProvider>
  );
}

export default SimpleApp;
