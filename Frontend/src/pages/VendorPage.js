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
  Chip,
  Avatar,
  Rating,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
  Alert,
  Tooltip
} from '@mui/material';
import {
  Add,
  Search,
  Edit,
  Delete,
  Phone,
  Email,
  LocationOn,
  Business,
  Star,
  Visibility,
  Assessment
} from '@mui/icons-material';

// Mock data for vendors
const mockVendors = [
  {
    id: 1,
    name: 'Siemens Healthineers',
    contactPerson: 'Dr. Michael Chen',
    email: 'michael.chen@siemens-healthineers.com',
    phone: '+1-555-0123',
    address: '40 Liberty Blvd, Malvern, PA 19355',
    category: 'Medical Equipment',
    rating: 4.8,
    contracts: 12,
    totalValue: 2500000,
    lastContract: '2024-08-15',
    status: 'Active',
    certifications: ['ISO 13485', 'FDA Approved'],
    specialties: ['MRI', 'CT', 'X-Ray', 'Ultrasound']
  },
  {
    id: 2,
    name: 'GE Healthcare',
    contactPerson: 'Sarah Williams',
    email: 'sarah.williams@gehealthcare.com',
    phone: '+1-555-0124',
    address: '3000 N Grandview Blvd, Waukesha, WI 53188',
    category: 'Medical Equipment',
    rating: 4.6,
    contracts: 8,
    totalValue: 1800000,
    lastContract: '2024-07-20',
    status: 'Active',
    certifications: ['ISO 13485', 'FDA Approved'],
    specialties: ['CT', 'MRI', 'Anesthesia', 'Monitoring']
  },
  {
    id: 3,
    name: 'Philips Healthcare',
    contactPerson: 'Robert Johnson',
    email: 'robert.johnson@philips.com',
    phone: '+1-555-0125',
    address: '3000 Minuteman Rd, Andover, MA 01810',
    category: 'Medical Equipment',
    rating: 4.7,
    contracts: 15,
    totalValue: 3200000,
    lastContract: '2024-08-01',
    status: 'Active',
    certifications: ['ISO 13485', 'FDA Approved', 'CE Mark'],
    specialties: ['Imaging', 'Patient Monitoring', 'Healthcare IT']
  },
  {
    id: 4,
    name: 'Medtronic',
    contactPerson: 'Lisa Anderson',
    email: 'lisa.anderson@medtronic.com',
    phone: '+1-555-0126',
    address: '710 Medtronic Pkwy, Minneapolis, MN 55432',
    category: 'Medical Devices',
    rating: 4.5,
    contracts: 6,
    totalValue: 950000,
    lastContract: '2024-06-15',
    status: 'Active',
    certifications: ['ISO 13485', 'FDA Approved'],
    specialties: ['Cardiac', 'Spinal', 'Diabetes', 'Surgical']
  },
  {
    id: 5,
    name: 'Johnson & Johnson',
    contactPerson: 'David Brown',
    email: 'david.brown@jnj.com',
    phone: '+1-555-0127',
    address: 'One Johnson & Johnson Plaza, New Brunswick, NJ 08933',
    category: 'Pharmaceuticals',
    rating: 4.3,
    contracts: 4,
    totalValue: 650000,
    lastContract: '2024-05-10',
    status: 'Inactive',
    certifications: ['FDA Approved', 'GMP'],
    specialties: ['Pharmaceuticals', 'Medical Devices', 'Consumer']
  }
];

const categories = ['All', 'Medical Equipment', 'Medical Devices', 'Pharmaceuticals', 'Supplies', 'Services'];
const statuses = ['All', 'Active', 'Inactive', 'Pending'];

function VendorPage() {
  const [vendors, setVendors] = useState(mockVendors);
  const [filteredVendors, setFilteredVendors] = useState(mockVendors);
  const [open, setOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    category: 'Medical Equipment',
    rating: 0,
    certifications: '',
    specialties: ''
  });

  // Filter vendors based on search and filters
  React.useEffect(() => {
    let filtered = vendors;

    if (searchTerm) {
      filtered = filtered.filter(vendor => 
        vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'All') {
      filtered = filtered.filter(vendor => vendor.category === categoryFilter);
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter(vendor => vendor.status === statusFilter);
    }

    setFilteredVendors(filtered);
  }, [vendors, searchTerm, categoryFilter, statusFilter]);

  const handleOpen = (vendor = null) => {
    if (vendor) {
      setSelectedVendor(vendor);
      setFormData({
        name: vendor.name,
        contactPerson: vendor.contactPerson,
        email: vendor.email,
        phone: vendor.phone,
        address: vendor.address,
        category: vendor.category,
        rating: vendor.rating,
        certifications: vendor.certifications.join(', '),
        specialties: vendor.specialties.join(', ')
      });
    } else {
      setSelectedVendor(null);
      setFormData({
        name: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: '',
        category: 'Medical Equipment',
        rating: 0,
        certifications: '',
        specialties: ''
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedVendor(null);
  };

  const handleSave = () => {
    const vendorData = {
      ...formData,
      certifications: formData.certifications.split(',').map(cert => cert.trim()),
      specialties: formData.specialties.split(',').map(spec => spec.trim())
    };

    if (selectedVendor) {
      setVendors(prev => prev.map(vendor => 
        vendor.id === selectedVendor.id 
          ? { ...vendor, ...vendorData }
          : vendor
      ));
      setAlertMessage('Vendor updated successfully!');
    } else {
      const newVendor = {
        ...vendorData,
        id: Math.max(...vendors.map(v => v.id)) + 1,
        contracts: 0,
        totalValue: 0,
        lastContract: null,
        status: 'Active'
      };
      setVendors(prev => [...prev, newVendor]);
      setAlertMessage('Vendor added successfully!');
    }
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 3000);
    handleClose();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Inactive': return 'error';
      case 'Pending': return 'warning';
      default: return 'default';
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
          Vendor Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage supplier relationships and vendor information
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
                    {vendors.length}
                  </Typography>
                  <Typography variant="body2">Total Vendors</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Business />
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
                    {vendors.filter(v => v.status === 'Active').length}
                  </Typography>
                  <Typography variant="body2">Active Vendors</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Assessment />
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
                    {vendors.reduce((sum, v) => sum + v.contracts, 0)}
                  </Typography>
                  <Typography variant="body2">Total Contracts</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Assessment />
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
                    4.6
                  </Typography>
                  <Typography variant="body2">Avg Rating</Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                  <Star />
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
                placeholder="Search vendors..."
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
                SelectProps={{ native: true }}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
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
                SelectProps={{ native: true }}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => handleOpen()}
                >
                  Add Vendor
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Vendors Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 600 }}>Vendor</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Rating</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Contracts</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredVendors.map((vendor) => (
              <TableRow key={vendor.id} hover>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {vendor.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                        {vendor.name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                        {vendor.specialties.slice(0, 2).map((specialty, index) => (
                          <Chip 
                            key={index} 
                            label={specialty} 
                            size="small" 
                            variant="outlined"
                            sx={{ fontSize: '0.75rem' }}
                          />
                        ))}
                      </Box>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Phone sx={{ fontSize: 16 }} />
                      {vendor.phone}
                    </Typography>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                      <Email sx={{ fontSize: 16 }} />
                      {vendor.email}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label={vendor.category} size="small" variant="outlined" />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Rating value={vendor.rating} readOnly size="small" />
                    <Typography variant="body2">({vendor.rating})</Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {vendor.contracts} contracts
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ${(vendor.totalValue / 1000000).toFixed(1)}M total
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={vendor.status}
                    color={getStatusColor(vendor.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="View">
                      <IconButton size="small">
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => handleOpen(vendor)}>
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
          {selectedVendor ? 'Edit Vendor' : 'Add New Vendor'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Vendor Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Contact Person"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                multiline
                rows={2}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                fullWidth
                label="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                SelectProps={{ native: true }}
              >
                {categories.slice(1).map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box>
                <Typography component="legend" variant="body2" sx={{ mb: 1 }}>
                  Rating
                </Typography>
                <Rating
                  value={formData.rating}
                  onChange={(event, newValue) => setFormData({ ...formData, rating: newValue })}
                />
              </Box>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Certifications (comma separated)"
                value={formData.certifications}
                onChange={(e) => setFormData({ ...formData, certifications: e.target.value })}
                placeholder="ISO 13485, FDA Approved, CE Mark"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Specialties (comma separated)"
                value={formData.specialties}
                onChange={(e) => setFormData({ ...formData, specialties: e.target.value })}
                placeholder="MRI, CT, X-Ray, Ultrasound"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            {selectedVendor ? 'Update' : 'Add'} Vendor
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default VendorPage;