import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Tooltip,
  InputAdornment,
  Alert,
  LinearProgress
} from '@mui/material';
import {
  Add,
  Search,
  FilterList,
  Edit,
  Delete,
  Visibility,
  MedicalServices,
  Build,
  Warning,
  CheckCircle,
  Schedule,
  LocationOn
} from '@mui/icons-material';

// Mock data for equipment
const mockEquipment = [
  {
    id: 1,
    name: 'MRI Scanner - Siemens',
    serialNumber: 'MRI-2023-001',
    category: 'Imaging',
    location: 'Radiology Dept - Room 101',
    status: 'Active',
    manufacturer: 'Siemens',
    model: 'MAGNETOM Vida',
    installDate: '2023-01-15',
    warrantyExpiry: '2026-01-15',
    lastMaintenance: '2024-08-15',
    nextMaintenance: '2024-11-15',
    cost: 1500000,
    condition: 'Excellent'
  },
  {
    id: 2,
    name: 'CT Scanner - GE',
    serialNumber: 'CT-2023-002',
    category: 'Imaging',
    location: 'Radiology Dept - Room 102',
    status: 'Maintenance',
    manufacturer: 'GE Healthcare',
    model: 'Revolution CT',
    installDate: '2023-03-10',
    warrantyExpiry: '2026-03-10',
    lastMaintenance: '2024-08-20',
    nextMaintenance: '2024-09-01',
    cost: 800000,
    condition: 'Good'
  },
  {
    id: 3,
    name: 'X-Ray Machine - Philips',
    serialNumber: 'XR-2023-003',
    category: 'Imaging',
    location: 'Emergency Dept',
    status: 'Active',
    manufacturer: 'Philips',
    model: 'DigitalDiagnost C90',
    installDate: '2023-05-20',
    warrantyExpiry: '2026-05-20',
    lastMaintenance: '2024-07-10',
    nextMaintenance: '2024-10-10',
    cost: 250000,
    condition: 'Good'
  },
  {
    id: 4,
    name: 'Ultrasound - Mindray',
    serialNumber: 'US-2023-004',
    category: 'Imaging',
    location: 'OB/GYN Dept',
    status: 'Inactive',
    manufacturer: 'Mindray',
    model: 'DC-80',
    installDate: '2023-07-01',
    warrantyExpiry: '2026-07-01',
    lastMaintenance: '2024-06-15',
    nextMaintenance: '2024-09-15',
    cost: 150000,
    condition: 'Needs Repair'
  },
  {
    id: 5,
    name: 'Ventilator - Medtronic',
    serialNumber: 'VT-2023-005',
    category: 'Life Support',
    location: 'ICU Ward',
    status: 'Active',
    manufacturer: 'Medtronic',
    model: 'Puritan Bennett 980',
    installDate: '2023-02-28',
    warrantyExpiry: '2026-02-28',
    lastMaintenance: '2024-08-01',
    nextMaintenance: '2024-11-01',
    cost: 45000,
    condition: 'Excellent'
  }
];

const categories = ['All', 'Imaging', 'Life Support', 'Laboratory', 'Surgical', 'Monitoring'];
const statuses = ['All', 'Active', 'Maintenance', 'Inactive'];
const conditions = ['Excellent', 'Good', 'Fair', 'Needs Repair'];

function EquipmentPage() {
  const [equipment, setEquipment] = useState(mockEquipment);
  const [filteredEquipment, setFilteredEquipment] = useState(mockEquipment);
  const [open, setOpen] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    serialNumber: '',
    category: 'Imaging',
    location: '',
    manufacturer: '',
    model: '',
    installDate: '',
    warrantyExpiry: '',
    cost: '',
    condition: 'Good'
  });

  // Filter equipment based on search and filters
  React.useEffect(() => {
    let filtered = equipment;

    if (searchTerm) {
      filtered = filtered.filter(eq => 
        eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eq.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        eq.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'All') {
      filtered = filtered.filter(eq => eq.category === categoryFilter);
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter(eq => eq.status === statusFilter);
    }

    setFilteredEquipment(filtered);
  }, [equipment, searchTerm, categoryFilter, statusFilter]);

  const handleOpen = (equipmentItem = null) => {
    if (equipmentItem) {
      setSelectedEquipment(equipmentItem);
      setFormData({
        name: equipmentItem.name,
        serialNumber: equipmentItem.serialNumber,
        category: equipmentItem.category,
        location: equipmentItem.location,
        manufacturer: equipmentItem.manufacturer,
        model: equipmentItem.model,
        installDate: equipmentItem.installDate,
        warrantyExpiry: equipmentItem.warrantyExpiry,
        cost: equipmentItem.cost,
        condition: equipmentItem.condition
      });
    } else {
      setSelectedEquipment(null);
      setFormData({
        name: '',
        serialNumber: '',
        category: 'Imaging',
        location: '',
        manufacturer: '',
        model: '',
        installDate: '',
        warrantyExpiry: '',
        cost: '',
        condition: 'Good'
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedEquipment(null);
  };

  const handleSave = () => {
    if (selectedEquipment) {
      // Update existing equipment
      setEquipment(prev => prev.map(eq => 
        eq.id === selectedEquipment.id 
          ? { ...eq, ...formData, lastMaintenance: new Date().toISOString().split('T')[0] }
          : eq
      ));
      setAlertMessage('Equipment updated successfully!');
    } else {
      // Add new equipment
      const newEquipment = {
        ...formData,
        id: Math.max(...equipment.map(e => e.id)) + 1,
        status: 'Active',
        installDate: formData.installDate || new Date().toISOString().split('T')[0],
        lastMaintenance: new Date().toISOString().split('T')[0],
        nextMaintenance: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };
      setEquipment(prev => [...prev, newEquipment]);
      setAlertMessage('Equipment added successfully!');
    }
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
    handleClose();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Maintenance': return 'warning';
      case 'Inactive': return 'error';
      default: return 'default';
    }
  };

  const getConditionColor = (condition) => {
    switch (condition) {
      case 'Excellent': return 'success';
      case 'Good': return 'info';
      case 'Fair': return 'warning';
      case 'Needs Repair': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Active': return <CheckCircle />;
      case 'Maintenance': return <Build />;
      case 'Inactive': return <Warning />;
      default: return <Schedule />;
    }
  };

  return (
    <Container maxWidth="xl">
      {showAlert && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {alertMessage}
        </Alert>
      )}

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
          Equipment Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage and monitor all medical equipment and devices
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
                    {equipment.length}
                  </Typography>
                  <Typography variant="body2">Total Equipment</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <MedicalServices />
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
                    {equipment.filter(e => e.status === 'Active').length}
                  </Typography>
                  <Typography variant="body2">Active</Typography>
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
                    {equipment.filter(e => e.status === 'Maintenance').length}
                  </Typography>
                  <Typography variant="body2">In Maintenance</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Build />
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
                    ${(equipment.reduce((sum, e) => sum + e.cost, 0) / 1000000).toFixed(1)}M
                  </Typography>
                  <Typography variant="body2">Total Value</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <LocationOn />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters and Actions */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                placeholder="Search equipment..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField
                select
                fullWidth
                label="Category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField
                select
                fullWidth
                label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {statuses.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  startIcon={<FilterList />}
                >
                  More Filters
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => handleOpen()}
                >
                  Add Equipment
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Equipment Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 600 }}>Equipment</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Location</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Condition</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Next Maintenance</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredEquipment.map((item) => (
              <TableRow key={item.id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                      {item.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.serialNumber}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label={item.category} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{item.location}</Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getStatusIcon(item.status)}
                    label={item.status}
                    color={getStatusColor(item.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={item.condition}
                    color={getConditionColor(item.condition)}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{item.nextMaintenance}</Typography>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="View">
                      <IconButton size="small">
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => handleOpen(item)}>
                        <Edit />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" color="error">
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedEquipment ? 'Edit Equipment' : 'Add New Equipment'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Equipment Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Serial Number"
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                fullWidth
                label="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {categories.slice(1).map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Manufacturer"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Model"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Install Date"
                type="date"
                value={formData.installDate}
                onChange={(e) => setFormData({ ...formData, installDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Warranty Expiry"
                type="date"
                value={formData.warrantyExpiry}
                onChange={(e) => setFormData({ ...formData, warrantyExpiry: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Cost"
                type="number"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: parseInt(e.target.value) })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                fullWidth
                label="Condition"
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
              >
                {conditions.map((condition) => (
                  <MenuItem key={condition} value={condition}>
                    {condition}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            {selectedEquipment ? 'Update' : 'Add'} Equipment
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default EquipmentPage;