import React from 'react';
import { Typography, Box } from '@mui/material';

function DebugPage() {
  console.log('DebugPage rendering...');
  
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>
        Debug Page - Testing Basic Rendering
      </Typography>
      <Typography variant="body1">
        If you can see this, React is working properly.
      </Typography>
      <Typography variant="body2" sx={{ mt: 2 }}>
        Current time: {new Date().toLocaleString()}
      </Typography>
    </Box>
  );
}

export default DebugPage;
